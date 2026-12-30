<script lang="ts" setup>
import { invoke } from "@tauri-apps/api/core";
import { useKanjiBankStore } from "../../store/kanjiBankStore";
const kanjiBank = useKanjiBankStore();
const openDevTools = () => invoke("open_devtools");
</script>
<template>
    <div class="flex flex-col gap-6 py-4">
        <div class="flex w-full gap-4">
            <div>
                <div class="text-lg underline">
                    Kanji
                </div>
                <div>
                    <span class="font-bold">Total</span>: {{ kanjiBank.summary.totalKanjiSource.anki +
                        kanjiBank.summary.totalKanjiSource.wanikani }}
                </div>
                <div>
                    Anki: {{ kanjiBank.summary.totalKanjiSource.anki }}
                </div>
                <div>
                    Wanikani: {{ kanjiBank.summary.totalKanjiSource.wanikani }}
                </div>
            </div>
            <div>
                <div class="text-lg underline">
                    Vocab
                </div>
                <div>
                    <span class="font-bold">Total</span>: {{ kanjiBank.summary.totalVocabSource.anki +
                        kanjiBank.summary.totalVocabSource.wanikani }}
                </div>
                <div>
                    Anki: {{ kanjiBank.summary.totalVocabSource.anki }}
                </div>
                <div>
                    Wanikani: {{ kanjiBank.summary.totalVocabSource.wanikani }}
                </div>
            </div>
        </div>
        <div>
            <UButton label="Open DevTools" icon="i-lucide-bug" color="neutral" variant="subtle" @click="openDevTools" />
        </div>
    </div>
</template>