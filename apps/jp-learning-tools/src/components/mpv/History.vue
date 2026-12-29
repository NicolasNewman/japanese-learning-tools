<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import type { HistoryEntry } from '../../lib/mpv/persistence'
import { useMpvHistoryStore } from '../../store/mpvHistoryStore'

const emit = defineEmits<{
  select: [entry: HistoryEntry]
}>()

const history = useMpvHistoryStore()
const error = ref('')

onMounted(async () => {
  try {
    await history.load()
  } catch (caught) {
    error.value = `Failed to load watch history: ${caught}`
  }
})

const formatTime = (seconds: number) => {
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60) % 60
  const parts = [minutes, total % 60].map((part) => String(part).padStart(2, '0'))
  return total >= 3600 ? [Math.floor(total / 3600), ...parts].join(':') : parts.join(':')
}

const columns: TableColumn<HistoryEntry>[] = [
  {
    accessorKey: 'path',
    header: 'File',
    cell: ({ row }) => row.original.path.split(/[\\/]/).pop()
  },
  {
    accessorKey: 'position',
    header: 'Position',
    cell: ({ row }) => {
      const { position, duration } = row.original
      return duration ? `${formatTime(position)} / ${formatTime(duration)}` : formatTime(position)
    }
  },
  {
    accessorKey: 'subDelay',
    header: 'Subtitle Offset',
    cell: ({ row }) => row.original.subDelay.toFixed(2)
  },
  {
    accessorKey: 'updatedAt',
    header: 'Last watched',
    cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString()
  }
]
</script>

<template>
  <UAlert v-if="error" color="error" :title="error" />
  <UTable :data="history.newestFirst" :columns="columns" empty="No watch history yet"
    :ui="{ tr: 'even:bg-elevated/25 data-[selectable=true]:cursor-pointer', td: 'whitespace-normal wrap-break-word' }"
    @select="(_event, row) => emit('select', row.original)" />
</template>
