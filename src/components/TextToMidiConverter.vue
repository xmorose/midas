<template>
  <div class="p-6 rounded-xl shadow-2xl
              bg-gradient-to-br from-glass-start to-glass-end
              backdrop-blur-lg border border-border-light
              flex flex-col">
    <h2 class="text-3xl font-semibold mb-6 text-center text-gray-100" style="text-shadow: 0px 1px 3px rgba(0,0,0,0.3);">
      Text to MIDI
    </h2>

    <textarea
        v-model="inputText"
        class="w-full flex-grow p-3 rounded-md bg-gray-800 bg-opacity-60 border border-border-light focus:ring-2 focus:ring-custom-teal focus:border-transparent outline-none resize-none mb-4 text-sm text-gray-200 min-h-[200px] sm:min-h-[268px]"
        placeholder="Paste your Human-Readable or Robot Mode text here..."
    ></textarea>

    <button
        @click="generateMidiFromText"
        class="w-full bg-custom-teal hover:bg-opacity-80 text-white font-bold py-3 px-4 rounded transition-colors"
        :disabled="!inputText.trim()"
    >
      Generate & Download MIDI
    </button>

    <p v-if="conversionError" class="mt-4 text-red-400 text-sm">{{ conversionError }}</p>
    <p v-if="successMessage" class="mt-4 text-green-400 text-sm">{{ successMessage }}</p>
  </div>
</template>

<script setup>
import {ref} from 'vue';
import {Writer, Track, NoteEvent} from 'midi-writer-js';
import {instrumentNameToProgram} from '../data/instrumentMap.js';

const inputText = ref('');
const conversionError = ref('');
const successMessage = ref('');
const TPQ = 128;

/**
 * Parses Robot Mode text format into track data
 * @param {Array} lines - Text lines to parse
 * @param {Object} globalSettings - Object to store BPM and time signature
 * @returns {Array} Array of track objects with notes and instruments
 */
const parseRobotMode = (lines, globalSettings) => {
  const tracks = [];
  let currentTrack = null;

  lines.forEach(line => {
    const cleanLine = line.trim();
    if (cleanLine.toUpperCase().startsWith('BPM:')) {
      globalSettings.tempo = parseInt(cleanLine.split(':')[1]) || 120;
    } else if (cleanLine.toUpperCase().startsWith('TS:')) {
      const parts = cleanLine.split(':')[1].split('/');
      globalSettings.timeSignature = [parseInt(parts[0]), parseInt(parts[1])];
    } else if (cleanLine.toUpperCase() === 'TRK') {
      if (currentTrack) tracks.push(currentTrack);
      currentTrack = {notes: [], instrument: 0};
    } else if (currentTrack && cleanLine.toUpperCase().startsWith('INS:')) {
      const instrumentPart = cleanLine.substring(4).trim();
      let program = parseInt(instrumentPart);
      if (isNaN(program)) {
        program = instrumentNameToProgram[instrumentPart.toLowerCase()] ?? 0;
      }
      currentTrack.instrument = Math.max(0, Math.min(127, program));
    } else if (currentTrack && cleanLine.includes('|')) {
      const parts = cleanLine.split('|');
      if (parts.length === 4) {
        currentTrack.notes.push({
          pitch: parseInt(parts[0]),
          start: parseFloat(parts[1]),
          duration: parseFloat(parts[2]),
          velocity: parseInt(parts[3])
        });
      }
    }
  });
  if (currentTrack) tracks.push(currentTrack);
  return tracks;
};

/**
 * Parses Human-Readable text format into track data
 * @param {Array} lines - Text lines to parse
 * @param {Object} globalSettings - Object to store BPM and time signature
 * @returns {Array} Array of track objects with notes and instruments
 */
const parseHumanMode = (lines, globalSettings) => {
  const tracks = [];
  let currentTrack = null;

  lines.forEach(line => {
    const cleanLine = line.trim();
    if (cleanLine.toUpperCase().startsWith('TEMPO:')) {
      globalSettings.tempo = parseInt(cleanLine.split(':')[1]) || 120;
    } else if (cleanLine.toUpperCase().startsWith('TIME_SIGNATURE:')) {
      const parts = cleanLine.split(':')[1].split('/');
      globalSettings.timeSignature = [parseInt(parts[0]), parseInt(parts[1])];
    } else if (cleanLine.toUpperCase() === 'START_TRACK') {
      currentTrack = {notes: [], instrument: 0};
    } else if (cleanLine.toUpperCase() === 'END_TRACK') {
      if (currentTrack) tracks.push(currentTrack);
      currentTrack = null;
    } else if (currentTrack) {
      const instrumentMatch = cleanLine.match(/^INSTRUMENT:\s*(.+)/i);
      if (instrumentMatch) {
        const instrumentPart = instrumentMatch[1].trim();
        let program = parseInt(instrumentPart);
        if (isNaN(program)) {
          program = instrumentNameToProgram[instrumentPart.toLowerCase()] ?? 0;
        }
        currentTrack.instrument = Math.max(0, Math.min(127, program));
      }
      const noteMatch = cleanLine.match(/^NOTE:\s*(\d+),\s*START:\s*([\d.]+),\s*DURATION:\s*([\d.]+),\s*VELOCITY:\s*(\d+)/i);
      if (noteMatch) {
        currentTrack.notes.push({
          pitch: parseInt(noteMatch[1]),
          start: parseFloat(noteMatch[2]),
          duration: parseFloat(noteMatch[3]),
          velocity: parseInt(noteMatch[4])
        });
      }
    }
  });
  return tracks;
};

/**
 * Main function to convert text input to MIDI file and download it
 */
const generateMidiFromText = () => {
  conversionError.value = '';
  successMessage.value = '';
  if (!inputText.value.trim()) {
    conversionError.value = "Input text cannot be empty.";
    return;
  }

  try {
    const lines = inputText.value.trim().split('\n');
    const textContent = inputText.value.toUpperCase();

    const isRobot = textContent.includes('TRK') || textContent.includes('|');

    const globalSettings = {tempo: 120, timeSignature: [4, 4]};
    const parsedTracks = isRobot
        ? parseRobotMode(lines, globalSettings)
        : parseHumanMode(lines, globalSettings);

    if (parsedTracks.length === 0) {
      conversionError.value = "No valid track data found. Ensure text format is correct.";
      return;
    }

    const trackWriters = parsedTracks.map(trackData => {
      const trackWriter = new Track();
      trackWriter.setTempo(globalSettings.tempo);
      trackWriter.setTimeSignature(globalSettings.timeSignature[0], globalSettings.timeSignature[1]);

      if (trackData.instrument > 0) {
        trackWriter.addEvent(new NoteEvent({pitch: [], duration: '0'}), (event) => {
          return {...event, type: 'program-change', program: trackData.instrument};
        });
      }

      trackData.notes.forEach(note => {
        const startTicks = Math.round(note.start * TPQ);
        const durationTicks = Math.round(note.duration * TPQ);
        if (durationTicks > 0 && note.pitch) {
          trackWriter.addEvent(new NoteEvent({
            pitch: [note.pitch],
            startTick: startTicks,
            duration: `T${durationTicks}`,
            velocity: Math.round(Math.max(0, Math.min(127, note.velocity)) / 127 * 100)
          }));
        }
      });
      return trackWriter;
    });

    const writer = new Writer(trackWriters);

    const base64String = writer.dataUri().split(',')[1];
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], {type: 'audio/midi'});

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'midas_generated.mid';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    successMessage.value = "MIDI file generated and download started!";

  } catch (error) {
    console.error("MIDI Generation Error:", error);
    conversionError.value = `Error generating MIDI: ${error.message}. Please check text format.`;
  }
};
</script>