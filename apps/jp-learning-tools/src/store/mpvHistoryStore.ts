import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { loadHistory, saveHistory, type HistoryEntry } from '../lib/mpv/persistence'

export const useMpvHistoryStore = defineStore('mpvHistory', () => {
  const entries = ref<Record<string, HistoryEntry>>({})
  let loading: Promise<void> | null = null

  // must resolve before record(), which would otherwise overwrite the saved history
  const load = () => {
    loading ??= loadHistory()
      .then((history) => {
        entries.value = history
      })
      .catch((error) => {
        loading = null
        throw error
      })
    return loading
  }

  const newestFirst = computed(() =>
    Object.values(entries.value).sort((a, b) => b.updatedAt - a.updatedAt)
  )

  const get = (path: string): HistoryEntry | undefined => entries.value[path]

  const record = async (entry: Omit<HistoryEntry, 'updatedAt'>) => {
    entries.value[entry.path] = { ...entry, updatedAt: Date.now() }
    await saveHistory(entries.value)
  }

  return { newestFirst, load, get, record }
})
