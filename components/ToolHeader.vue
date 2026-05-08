<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  icon: any
}>()
</script>

<template>
  <div class="max-w-4xl mx-auto text-center mb-16 px-6">
    <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-6 text-indigo-400">
      <component :is="icon" class="w-8 h-8" />
    </div>
    <h1 class="text-4xl md:text-5xl font-bold mb-4 text-gradient">{{ title }}</h1>
    <p class="text-white/60 text-lg md:text-xl max-w-2xl mx-auto">
      {{ subtitle }}
    </p>
  </div>
</template>
