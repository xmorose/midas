<template>
  <div class="flex items-center justify-center space-x-4 mb-6">
    <span :class="['text-sm font-medium', !isRobotMode ? 'text-custom-teal' : 'text-gray-400']">
      Human-Readable
    </span>
    <label for="mode-toggle" class="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" id="mode-toggle" class="sr-only peer" :checked="isRobotMode" @change="toggleMode">
      <div class="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-custom-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-custom-teal"></div>
    </label>
    <span :class="['text-sm font-medium', isRobotMode ? 'text-custom-teal' : 'text-gray-400']">
      🤖 Robot Mode
    </span>
  </div>
</template>

<script setup>
defineProps({
  isRobotMode: Boolean,
});

const emit = defineEmits(['update:isRobotMode']);

const toggleMode = (event) => {
  emit('update:isRobotMode', event.target.checked);
};
</script>