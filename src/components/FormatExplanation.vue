<template>
  <div class="w-full max-w-6xl mt-8 md:mt-12 p-6 rounded-xl shadow-2xl bg-gradient-to-br from-glass-start to-glass-end backdrop-blur-md border border-border-light">
    <h2 class="text-3xl font-semibold mb-6 text-center text-gray-100" style="text-shadow: 0px 1px 3px rgba(0,0,0,0.3);">
      AI Prompt Composer
    </h2>
    <div class="text-center text-sm text-gray-300 mb-6 p-3 bg-gray-900 bg-opacity-30 rounded-md">
      <p v-if="midiText">
        <span class="font-bold text-custom-teal">MIDI text detected!</span> Click a button below to copy the complete prompt package to your clipboard.
      </p>
      <p v-else>
        Generate text from a MIDI file above to enable the prompt composer.
      </p>
    </div>
    <div class="space-y-6">
      <div v-for="preset in promptPresets" :key="preset.id" class="bg-gray-800 bg-opacity-70 p-4 rounded-lg border border-border-light">
        <h4 class="font-semibold text-lg mb-2 text-custom-teal">{{ preset.title }}</h4>
        <p class="text-sm text-gray-300 mb-4">{{ preset.description }}</p>
        <button
            @click="copyFullPackage(preset.id)"
            :class="['w-full sm:w-auto text-white font-bold py-2 px-4 rounded transition-colors', midiText ? 'bg-custom-blue hover:bg-opacity-80' : 'bg-gray-600 cursor-not-allowed']"
            :disabled="!midiText"
        >
          {{ getButtonText(preset.id) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue';
import { generateFullPrompt, promptPresets } from '../utils/promptLibrary.js';

const { midiText, isRobotMode } = inject('midiContext');
const copiedPresetId = ref(null);

const getButtonText = (presetId) => {
  if (copiedPresetId.value === presetId) {
    return 'Copied Everything!';
  }
  if (midiText.value) {
    return 'Copy Complete Prompt Package';
  }
  return 'Generate MIDI Text First';
};

const copyFullPackage = (presetId) => {
  if (!navigator.clipboard || !midiText.value) return;

  const fullTextToCopy = generateFullPrompt(presetId, midiText.value, isRobotMode.value);

  navigator.clipboard.writeText(fullTextToCopy).then(() => {
    copiedPresetId.value = presetId;
    setTimeout(() => {
      copiedPresetId.value = null;
    }, 2500);
  });
};
</script>