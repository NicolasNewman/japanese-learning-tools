<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import AnkiConnectClient from "../../lib/anki";
import KanjiBank from "../../lib/kanjiBank";
import { kanjiImporter } from "../../lib/importer";
import { ankiSettingsStore } from "../../lib/importer/anki/store";
import { useKanjiBankStore } from "../../store/kanjiBankStore";

type AnkiInfo = {
  decks: string[];
  models: Record<string, { count: number; fields: string[] }>;
};

const loading = ref(true);
const saving = ref(false);
const syncing = ref(false);
const ankiInfo = ref<AnkiInfo | null>(null);
const error = ref("");
const success = ref("");
const lastSync = ref<Date | null>(null);
const syncedModels = ref<Record<string, { kanji: string; meaning: string }>>({});
const syncedDecks = ref<string[]>([]);
const kanjiBank = useKanjiBankStore();

const disabled = computed(() => saving.value || syncing.value);

onMounted(async () => {
  try {
    ankiInfo.value = await AnkiConnectClient.getInitialInfo();
    const [storedLastSync, storedModels, storedDecks] = await Promise.all([
      ankiSettingsStore.get("lastSync"),
      ankiSettingsStore.get("syncedModels"),
      ankiSettingsStore.get("syncedDecks"),
    ]);
    lastSync.value = storedLastSync ? new Date(storedLastSync) : null;
    syncedModels.value = storedModels ? { ...storedModels } : {};
    syncedDecks.value = storedDecks ? [...storedDecks] : [];
  } catch (caught) {
    console.error(caught);
    console.log(caught)
    error.value = `Error loading Anki data: ${caught}`;
  } finally {
    loading.value = false;
  }
});

function ensureModel(modelName: string) {
  if (!syncedModels.value[modelName]) {
    syncedModels.value[modelName] = { kanji: "", meaning: "" };
  }
}

async function saveSettings() {
  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    await ankiSettingsStore.set("syncedModels", { ...syncedModels.value });
    await ankiSettingsStore.set("syncedDecks", [...syncedDecks.value]);
    success.value = "Anki settings saved.";
  } catch (caught) {
    error.value = `${caught}`;
  } finally {
    saving.value = false;
  }
}

async function updateFromAnki() {
  if (
    Object.keys(syncedModels.value).length === 0 ||
    syncedDecks.value.length === 0
  ) {
    error.value = "Select at least one model and one deck before updating.";
    return;
  }

  syncing.value = true;
  error.value = "";
  success.value = "";
  try {
    const result = await (
      await kanjiImporter.anki(syncedModels.value, syncedDecks.value)
    ).load();
    const changelog = await KanjiBank.batchKanji(result);
    await kanjiBank.reload();
    const syncDate = new Date();
    await ankiSettingsStore.set("lastSync", syncDate);
    lastSync.value = syncDate;
    success.value = `Updated ${Object.keys(changelog).length} kanji from Anki.`;
  } catch (caught) {
    error.value = `Failed to update Anki data: ${caught}`;
  } finally {
    syncing.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 py-4">
    <h1 class="text-xl font-semibold">Anki</h1>

    <UAlert v-if="error" color="error" title="Anki import failed" :description="error" />
    <UAlert v-if="success" color="success" title="Success" :description="success" />

    <div v-if="loading" class="flex items-center gap-2 text-muted">
      <UIcon name="i-lucide-loader-circle" class="animate-spin" />
      Loading Anki data...
    </div>

    <form v-else-if="ankiInfo" class="flex flex-col gap-6" @submit.prevent="saveSettings">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section class="flex flex-col gap-3">
          <h2 class="font-medium">Models</h2>
          <div
            v-for="(model, modelName) in ankiInfo.models"
            :key="modelName"
            class="flex flex-col gap-2 rounded border border-muted p-3"
          >
            <div class="flex items-center gap-2">
              <UCheckbox
                :model-value="Boolean(syncedModels[modelName])"
                :label="`${modelName} (${model.count})`"
                @update:model-value="(checked: boolean | 'indeterminate') => {
                  if (checked !== true) delete syncedModels[modelName]
                  else ensureModel(modelName)
                }"
              />
            </div>
            <div v-if="syncedModels[modelName]" class="grid grid-cols-2 gap-2">
              <USelect
                v-model="syncedModels[modelName].kanji"
                :items="model.fields"
                placeholder="Kanji field"
              />
              <USelect
                v-model="syncedModels[modelName].meaning"
                :items="model.fields"
                placeholder="Meaning field"
              />
            </div>
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="font-medium">Decks</h2>
          <UCheckbox
            v-for="deck in ankiInfo.decks"
            :key="deck"
            v-model="syncedDecks"
            :value="deck"
            :label="deck"
          />
        </section>
      </div>

      <div class="flex items-center gap-3">
        <UButton type="submit" color="success" :loading="saving" :disabled="disabled">
          Save
        </UButton>
        <UButton
          type="button"
          color="primary"
          :loading="syncing"
          :disabled="disabled"
          @click="updateFromAnki"
        >
          Update
        </UButton>
        <span class="text-sm text-muted">
          Last updated: {{ lastSync ? lastSync.toLocaleString() : "never" }}
        </span>
      </div>
    </form>
  </div>
</template>