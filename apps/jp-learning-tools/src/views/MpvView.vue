<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TabsItem } from '@nuxt/ui'
import Control from '../components/mpv/Control.vue'
import History from '../components/mpv/History.vue'
import HowTo from '../components/mpv/HowTo.vue'
import MpvaciousInstructions from '../components/mpv/MpvaciousInstructions.vue'
import { useMpvStore } from '../store/mpvStore'

const mpv = useMpvStore()

const isRunning = computed(() => mpv.status === 'running' || mpv.status === 'stopping')
const isLoading = computed(() => mpv.status === 'starting' || mpv.status === 'stopping')

const activeTab = ref('home')

const tabs = computed<TabsItem[]>(() => [
  { label: 'Home', value: 'home', slot: 'home' },
  { label: 'How-to', value: 'how-to', slot: 'how-to' },
  { label: 'Control', value: 'control', slot: 'control', disabled: !isRunning.value },
  { label: 'History', value: 'history', slot: 'history' }
])

const fileName = computed(() => mpv.mediaFile?.split(/[\\/]/).pop())

</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-2">
    <UAlert v-if="mpv.error" color="error" title="MPV error" :description="mpv.error" />
    <UTabs v-model="activeTab" :items="tabs" :unmount-on-hide="false" variant="link" class="min-h-0 flex-1"
      :ui="{ content: 'min-h-0 overflow-y-auto' }">
      <template #home>
        <h2 class="mb-4 text-2xl font-bold">MPV Player Control</h2>
        <MpvaciousInstructions />
      </template>
      <template #how-to>
        <HowTo />
      </template>
      <template #control>
        <Control />
      </template>
      <template #history>
        <History @select="(entry) => mpv.setMediaFile(entry.path)" />
      </template>
    </UTabs>

    <div class="flex items-center gap-4">
      <UButton label="Select Video" icon="i-lucide-file" class="shrink-0" :disabled="isLoading"
        @click="mpv.selectVideo" />
      <UButton v-if="!isRunning" label="Start mpv" class="shrink-0" :loading="isLoading" @click="mpv.start" />
      <UButton v-else label="Stop mpv" color="error" class="shrink-0" :loading="isLoading" @click="mpv.stop" />
      <div class="min-w-0 truncate text-sm text-muted">
        {{ fileName ? `Selected file: ${fileName}` : 'No file selected' }}
      </div>
    </div>
  </div>
</template>