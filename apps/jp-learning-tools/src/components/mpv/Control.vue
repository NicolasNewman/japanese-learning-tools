<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMpvStore } from '../../store/mpvStore'

const mpv = useMpvStore()

// v-model.number leaves an empty string when the input is cleared
const input = ref<number | string>(0)
const delay = computed(() => Number(input.value) || 0)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2">
      <span class="min-w-1/3">
        {{ delay >= 0 ? 'Increase' : 'Decrease' }} timings by {{ Math.abs(delay) }}s
      </span>
      <UInput v-model.number="input" type="number" step="0.05" class="w-24" />
      <UButton label="Adjust timings" :disabled="mpv.status !== 'running' || delay === 0"
        @click="mpv.adjustSubDelay(delay)" />
    </div>
    <div class="text-sm text-muted">Current subtitle offset: {{ mpv.subDelay.toFixed(2) }}s</div>
  </div>
</template>
