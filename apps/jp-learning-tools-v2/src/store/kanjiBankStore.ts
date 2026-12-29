import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type {
  KanjiBankEntry,
  KanjiSource,
} from "@nicolasnewman/kanji-bank-types";
import KanjiBank from "../lib/kanjiBank";

type Entry = [string, KanjiBankEntry<unknown>];

interface Summary {
  total: number;
  totalSource: Record<KanjiSource, number>;
  totalKanjiSource: Record<KanjiSource, number>;
  totalVocabSource: Record<KanjiSource, number>;
  kanji: Entry[];
  kanjiLookup: Record<string, boolean>;
  vocab: Entry[];
}

export const useKanjiBankStore = defineStore("kanjiBank", () => {
  const entries = ref<Entry[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  let latestRequest = 0;

  const summary = computed<Summary>(() => {
    const result: Summary = {
      total: 0,
      totalSource: { anki: 0, wanikani: 0 },
      totalKanjiSource: { anki: 0, wanikani: 0 },
      totalVocabSource: { anki: 0, wanikani: 0 },
      kanji: [],
      kanjiLookup: {},
      vocab: [],
    };

    for (const entry of entries.value) {
      const [text, data] = entry;
      result.total++;
      result.totalSource[data.source]++;

      if (data.type === "kanji") {
        result.kanji.push(entry);
        result.kanjiLookup[text] = true;
        result.totalKanjiSource[data.source]++;
      } else {
        result.vocab.push(entry);
        result.totalVocabSource[data.source]++;
      }
    }

    return result;
  });

  async function reload() {
    const request = ++latestRequest;
    loading.value = true;
    error.value = null;
    try {
      const data = await KanjiBank.getAll<unknown>();
      if (request === latestRequest) {
        entries.value = data;
      }
    } catch (cause) {
      if (request === latestRequest) {
        error.value = `Failed to load kanji bank: ${cause}`;
      }
      throw cause;
    } finally {
      if (request === latestRequest) {
        loading.value = false;
      }
    }
  }

  return { entries, summary, loading, error, reload };
});
