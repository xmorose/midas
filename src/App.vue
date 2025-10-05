<template>
  <div class="min-h-screen flex flex-col items-center justify-start p-4 sm:p-6 md:p-8 selection:bg-custom-teal selection:text-white">
    <header class="my-8 sm:my-12 text-center">
      <h1 class="text-5xl sm:text-6xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-custom-teal via-teal-400 to-custom-blue">Midas</h1>
      <p class="text-xl sm:text-2xl text-gray-300">Convert MIDI to AI-Readable Text and Back</p>
    </header>

    <main class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 px-2">
      <MidiToTextConverter />
      <TextToMidiConverter />
    </main>

    <FormatExplanation />

    <footer class="mt-12 mb-6 text-center text-gray-400 text-sm">
      <p>&copy; {{ new Date().getFullYear() }} Midas Project. AI Music Generation Tool.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, provide, readonly } from 'vue';
import MidiToTextConverter from './components/MidiToTextConverter.vue';
import TextToMidiConverter from './components/TextToMidiConverter.vue';
import FormatExplanation from './components/FormatExplanation.vue';

const sharedMidiText = ref('');
const isRobotMode = ref(true);

const updateMidiTextAndMode = (newText, robotMode) => {
  sharedMidiText.value = newText;
  isRobotMode.value = robotMode;
};

provide('midiContext', {
  midiText: readonly(sharedMidiText),
  isRobotMode: readonly(isRobotMode),
  updateMidiTextAndMode: updateMidiTextAndMode
});
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
}
</style>