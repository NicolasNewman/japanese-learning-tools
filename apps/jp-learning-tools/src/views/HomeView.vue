<script lang="ts" setup>
import KanjiTable from "../components/KanjiTable.vue";
import { useKanjiBankStore } from "../store/kanjiBankStore";

const kanjiBank = useKanjiBankStore();
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <KanjiTable :data="kanjiBank.summary.vocab" :kanji-lookup="kanjiBank.summary.kanjiLookup"
      :loading="kanjiBank.loading" />
  </div>
</template>