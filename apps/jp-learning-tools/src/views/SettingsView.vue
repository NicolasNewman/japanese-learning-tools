<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TabsItem } from '@nuxt/ui'

const route = useRoute()
const router = useRouter()

const tabs: TabsItem[] = [
  {
    label: 'General',
    icon: 'i-lucide-settings',
    value: '/settings/general'
  },
  {
    label: 'Anki',
    icon: 'i-lucide-book',
    value: '/settings/anki'
  },
  {
    label: 'WaniKani',
    icon: 'i-lucide-book',
    value: '/settings/wanikani'
  },
  {
    label: 'MPV',
    icon: 'i-lucide-video',
    value: '/settings/mpv'
  }
]

const activeTab = computed({
  get: () => route.path,
  set: (path: string) => {
    router.push(path)
  }
})
</script>

<template>
  <div>
    <UTabs v-model="activeTab" :items="tabs" :content="false" class="w-full" />
    <RouterView />
  </div>
</template>