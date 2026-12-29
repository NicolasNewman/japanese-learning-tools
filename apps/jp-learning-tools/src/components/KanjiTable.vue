<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { TableColumn } from "@nuxt/ui";
import type { KanjiBankEntry } from "@nicolasnewman/kanji-bank-types";

type Entry = [string, KanjiBankEntry<unknown>];
type Row = KanjiBankEntry<unknown> & {
  value: string;
  kanjiKnown: boolean[];
};

const props = defineProps<{
  data: Entry[];
  kanjiLookup: Record<string, boolean>;
  loading: boolean;
}>();

const columns: TableColumn<Row>[] = [
  { accessorKey: "value", header: "Value", meta: { class: { th: "w-32" } } },
  { accessorKey: "meaning", header: "Meaning" },
  { accessorKey: "level", header: "Level", meta: { class: { th: "w-28" } } },
  { accessorKey: "metadata", header: "Metadata", meta: { class: { th: "w-64" } } },
  { accessorKey: "source", header: "Source", meta: { class: { th: "w-28" } } },
];

const filter = ref("");
const page = ref(1);
const pageSize = 15;

const rows = computed<Row[]>(() =>
  props.data
    .filter(([value]) => !value.includes("\\text"))
    .map(([value, entry]) => ({
      ...entry,
      value,
      kanjiKnown: Array.from(value, (character) => !!props.kanjiLookup[character]),
    })),
);
const filteredRows = computed(() => {
  const query = filter.value.toLowerCase();
  return rows.value.filter((row) => row.value.toLowerCase().includes(query));
});
const pageRows = computed(() =>
  filteredRows.value.slice((page.value - 1) * pageSize, page.value * pageSize),
);

watch(filter, () => {
  page.value = 1;
});
watch(() => filteredRows.value.length, (total) => {
  page.value = Math.min(page.value, Math.max(1, Math.ceil(total / pageSize)));
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function metadataLines(row: Row): string[] {
  const metadata = row.metadata;
  if (!isRecord(metadata)) return ["Metadata unavailable"];

  if (row.source === "wanikani") {
    const lines: string[] = [];
    if (isRecord(metadata.vocabularyData)) {
      const { partsOfSpeech, readings } = metadata.vocabularyData;
      if (Array.isArray(partsOfSpeech)) {
        lines.push(`PoS: ${partsOfSpeech.filter((value) => typeof value === "string").join(", ")}`);
      }
      if (Array.isArray(readings)) {
        lines.push(`Reading: ${readings
          .filter(isRecord)
          .map((reading) => reading.reading)
          .filter((reading) => typeof reading === "string")
          .join(", ")}`);
      }
    }
    if (typeof metadata.level === "string") lines.push(`Level: ${metadata.level}`);
    return lines.length ? lines : ["Metadata unavailable"];
  }

  const lines: string[] = [];
  if (typeof metadata.deckName === "string") lines.push(`Deck: ${metadata.deckName}`);
  if (isRecord(metadata.stats)) {
    const { interval, lapses, reps } = metadata.stats;
    if (typeof interval === "number" && typeof lapses === "number" && typeof reps === "number") {
      lines.push(`Stats: I: ${interval}, L: ${lapses}, R: ${reps}`);
    }
  }
  if (typeof metadata.modelName === "string") lines.push(`Model: ${metadata.modelName}`);
  if (typeof metadata.cardId === "number") lines.push(`Card ID: ${metadata.cardId}`);
  return lines.length ? lines : ["Metadata unavailable"];
}

function waniKaniUrl(row: Row): string | undefined {
  if (
    row.source === "wanikani" &&
    isRecord(row.metadata) &&
    typeof row.metadata.url === "string" &&
    /^https:\/\/(?:www\.)?wanikani\.com\//i.test(row.metadata.url)
  ) {
    return row.metadata.url;
  }
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-4">
    <div>
    <UInput v-model="filter" aria-label="Filter vocabulary" placeholder="Filter vocab..." class="w-full max-w-sm" />      
    </div>
    <UTable :data="pageRows" :columns="columns" :loading="loading" :ui="{
      base: 'w-full min-w-[52rem] table-fixed',
      td: 'whitespace-normal wrap-break-word',
    }" empty="No results." class="rounded-md border border-default">
      <template #value-cell="{ row }">
        <span class="text-xl text-primary">
          <span v-for="(character, index) in Array.from(row.original.value)" :key="index"
            :class="row.original.kanjiKnown[index] ? 'underline decoration-secondary underline-offset-8' : ''">{{
            character }}</span>
        </span>
      </template>
      <template #metadata-cell="{ row }">
        <div class="text-sm text-muted">
          <div v-for="(line, index) in metadataLines(row.original)" :key="index">{{ line }}</div>
        </div>
      </template>
      <template #source-cell="{ row }">
        <a v-if="waniKaniUrl(row.original)" :href="waniKaniUrl(row.original)" target="_blank" rel="noopener noreferrer"
          class="text-primary underline">Wanikani</a>
        <span v-else>{{ row.original.source === "anki" ? "Anki" : "Wanikani" }}</span>
      </template>
    </UTable>
    <UPagination v-if="filteredRows.length > pageSize" v-model:page="page" :total="filteredRows.length"
      :items-per-page="pageSize" />
  </div>
</template>
