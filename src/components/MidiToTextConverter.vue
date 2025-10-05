<template>
  <div class="p-6 rounded-xl shadow-2xl bg-gradient-to-br from-glass-start to-glass-end backdrop-blur-lg border border-border-light flex flex-col">
    <h2 class="text-3xl font-semibold mb-4 text-center text-gray-100" style="text-shadow: 0px 1px 3px rgba(0,0,0,0.3);">
      MIDI to Text
    </h2>
    <ModeSwitcher v-model:isRobotMode="isRobotMode" />
    <div
        @dragenter.prevent="handleDragEnter"
        @dragover.prevent="handleDragOver"
        @dragleave.prevent="handleDragLeave"
        @drop.prevent="handleDrop"
        :class="['border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors duration-300 mb-6', isDragging ? 'border-custom-blue bg-custom-blue bg-opacity-20 scale-105' : 'border-border-light hover:border-custom-teal']"
        @click="triggerFileInput"
    >
      <input type="file" ref="fileInputRef" @change="onFileSelect" accept=".mid,.midi" class="hidden" />
      <p v-if="!fileName" class="text-gray-300">Drag & Drop MIDI file here, or click to select</p>
      <p v-if="fileName" class="text-lg text-gray-200">Selected: {{ fileName }}</p>
    </div>
    <div v-if="midiTextOutput" class="mt-auto">
      <h3 class="text-xl font-semibold mb-2 text-gray-200">Generated Text:</h3>
      <textarea
          readonly
          v-model="midiTextOutput"
          class="w-full h-48 p-3 rounded-md bg-gray-800 bg-opacity-60 border border-border-light focus:ring-2 focus:ring-custom-teal focus:border-transparent outline-none resize-none text-sm text-gray-200"
      ></textarea>
      <button
          @click="copyTextOnly"
          class="mt-4 bg-custom-blue hover:bg-opacity-80 text-white font-bold py-2 px-4 rounded transition-colors w-full"
      >
        {{ copyButtonText }}
      </button>
    </div>
    <p v-if="errorMessage" class="mt-4 text-red-400 text-sm">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { ref, inject, watch } from 'vue';
import { Midi } from '@tonejs/midi';
import ModeSwitcher from './ModeSwitcher.vue';

const { updateMidiTextAndMode } = inject('midiContext');

const isRobotMode = ref(true);
const midiTextOutput = ref('');
const fileInputRef = ref(null);
const fileName = ref('');
const errorMessage = ref('');
const isDragging = ref(false);
const copyButtonText = ref('Copy MIDI Text');

watch([midiTextOutput, isRobotMode], ([text, robotMode]) => {
  if (text) {
    updateMidiTextAndMode(text, robotMode);
  }
});

/**
 * Converts MIDI data to text format (Robot Mode or Human-Readable)
 * @param {Object} midi - Parsed MIDI data from @tonejs/midi
 */
const generateTextFromMidi = (midi) => {
  let output = '';
  const firstTempo = midi.header.tempos[0]?.bpm;
  const firstTimeSignature = midi.header.timeSignatures[0]?.timeSignature;

  if (isRobotMode.value) {
    if (firstTempo) output += `BPM:${Math.round(firstTempo)}\n`;
    if (firstTimeSignature) output += `TS:${firstTimeSignature.join('/')}\n`;
  } else {
    if (firstTempo) output += `TEMPO: ${Math.round(firstTempo)}\n`;
    if (firstTimeSignature) output += `TIME_SIGNATURE: ${firstTimeSignature.join('/')}\n`;
  }
  if (firstTempo || firstTimeSignature) output += '\n';

  midi.tracks.forEach((track) => {
    if (track.notes.length === 0) return;
    if (isRobotMode.value) {
      output += `TRK\n`;
      output += `INS:${track.instrument.name || track.instrument.number}\n`;
      track.notes.forEach(note => {
        const tempoForBeatConversion = firstTempo || 120;
        const beatsPerSecond = tempoForBeatConversion / 60;
        const startTimeInBeats = note.time * beatsPerSecond;
        const durationInBeats = note.duration * beatsPerSecond;
        output += `${note.midi}|${startTimeInBeats.toFixed(3)}|${durationInBeats.toFixed(3)}|${Math.round(note.velocity * 127)}\n`;
      });
      output += `\n`;
    } else {
      output += `START_TRACK\n`;
      output += `INSTRUMENT: ${track.instrument.name || track.instrument.number}\n`;
      track.notes.forEach(note => {
        const tempoForBeatConversion = firstTempo || 120;
        const beatsPerSecond = tempoForBeatConversion / 60;
        const startTimeInBeats = note.time * beatsPerSecond;
        const durationInBeats = note.duration * beatsPerSecond;
        output += `NOTE: ${note.midi}, START: ${startTimeInBeats.toFixed(3)}, DURATION: ${durationInBeats.toFixed(3)}, VELOCITY: ${Math.round(note.velocity * 127)}\n`;
      });
      output += `END_TRACK\n\n`;
    }
  });

  midiTextOutput.value = output.trim() || 'No notes found.';
};

/**
 * Processes uploaded MIDI file and converts to text
 * @param {File} file - MIDI file from drag-drop or file input
 */
const handleFile = async (file) => {
  fileName.value = file.name;
  errorMessage.value = '';
  midiTextOutput.value = 'Processing...';
  updateMidiTextAndMode('', isRobotMode.value);
  try {
    const arrayBuffer = await file.arrayBuffer();
    const midi = new Midi(arrayBuffer);
    generateTextFromMidi(midi);
  } catch (error) {
    errorMessage.value = 'Error parsing MIDI file.';
    midiTextOutput.value = '';
  }
};
const copyTextOnly = () => {
  navigator.clipboard.writeText(midiTextOutput.value).then(() => {
    copyButtonText.value = 'Copied!';
    setTimeout(() => { copyButtonText.value = 'Copy MIDI Text'; }, 2500);
  });
};
const triggerFileInput = () => { fileInputRef.value?.click(); };
const handleDragEnter = (e) => { isDragging.value = true; e.dataTransfer.dropEffect = 'copy'; };
const handleDragOver = (e) => { e.dataTransfer.dropEffect = 'copy'; };
const handleDragLeave = () => { isDragging.value = false; };
const handleDrop = (e) => {
  isDragging.value = false;
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) handleFile(files[0]);
};
const onFileSelect = (e) => {
  const files = e.target.files;
  if (files && files.length > 0) handleFile(files[0]);
};
</script>