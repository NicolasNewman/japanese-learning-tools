<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { openUrl } from "@tauri-apps/plugin-opener";
import KanjiBank from "../../lib/kanjiBank";
import { kanjiImporter } from "../../lib/importer";
import { waniKaniSettingsStore } from "../../lib/importer/wanikani/store";
import { useKanjiBankStore } from "../../store/kanjiBankStore";

const apiKey = ref("");
const savedApiKey = ref("");
const lastSync = ref<Date | null>(null);
const saving = ref(false);
const syncing = ref(false);
const loading = ref(true);
const error = ref("");
const success = ref("");
const kanjiBank = useKanjiBankStore();

const saveDisabled = computed(
  () => saving.value || syncing.value || apiKey.value === savedApiKey.value,
);
const updateDisabled = computed(() => syncing.value || saving.value || !savedApiKey.value);

onMounted(async () => {
  const [storedApiKey, storedLastSync] = await Promise.all([
    waniKaniSettingsStore.get("apiKey"),
    waniKaniSettingsStore.get("lastSync"),
  ]);
  savedApiKey.value = storedApiKey ?? "";
  apiKey.value = storedApiKey ?? "";
  lastSync.value = storedLastSync ? new Date(storedLastSync) : null;
  loading.value = false;
});

async function saveApiKey() {
  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    await waniKaniSettingsStore.set("apiKey", apiKey.value);
    savedApiKey.value = apiKey.value;
    success.value = "WaniKani API key saved.";
  } catch (caught) {
    error.value = `${caught}`;
  } finally {
    saving.value = false;
  }
}

async function updateFromWaniKani() {
  syncing.value = true;
  error.value = "";
  success.value = "";
  try {
    const result = await (
      await kanjiImporter.wanikani(savedApiKey.value)
    ).load();
    const changelog = await KanjiBank.batchKanji(result);
    await kanjiBank.reload();
    const syncDate = new Date();
    await waniKaniSettingsStore.set("lastSync", syncDate);
    lastSync.value = syncDate;
    success.value = `Updated ${Object.keys(changelog).length} kanji from WaniKani.`;
  } catch (caught) {
    error.value = `Failed to update WaniKani data: ${caught}`;
  } finally {
    syncing.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 py-4">
    <h1 class="text-xl font-semibold">WaniKani</h1>

    <UAlert v-if="error" color="error" title="WaniKani import failed" :description="error" />
    <UAlert v-if="success" color="success" title="Success" :description="success" />

    <div v-if="loading" class="flex items-center gap-2 text-muted">
      <UIcon name="i-lucide-loader-circle" class="animate-spin" />
      Loading settings...
    </div>

    <form v-else class="flex flex-col gap-4" @submit.prevent="saveApiKey">
      <div class="flex max-w-md flex-col gap-2">
        <label for="wanikani-api-key" class="font-medium">API Key</label>
        <UInput
          id="wanikani-api-key"
          v-model="apiKey"
          type="password"
          placeholder="WaniKani API Key"
          required
        />
        <p class="text-sm text-muted">
          Your API key can be found
          <UButton
            type="button"
            variant="link"
            class="p-0"
            @click="openUrl('https://www.wanikani.com/settings/personal_access_tokens')"
          >
            here
          </UButton>.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <UButton
          type="submit"
          color="success"
          :loading="saving"
          :disabled="saveDisabled"
        >
          Save
        </UButton>
        <UButton
          type="button"
          color="secondary"
          :loading="syncing"
          :disabled="updateDisabled"
          @click="updateFromWaniKani"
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