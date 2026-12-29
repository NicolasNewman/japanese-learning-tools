<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  DEFAULT_MPV_SETTINGS,
  loadMpvSettings,
  saveMpvSettings,
  type MpvSettings
} from '../../lib/mpv/persistence'

const settings = ref<MpvSettings | null>(null)
const saving = ref(false)
const error = ref('')
const success = ref('')

const autoclipMethods = [
  { label: 'Clipboard', value: 'clipboard' },
  { label: 'GoldenDict', value: 'goldendict' },
  { label: 'Custom command', value: 'custom_command' }
]

onMounted(async () => {
  try {
    settings.value = await loadMpvSettings()
  } catch (caught) {
    error.value = `Error loading MPV settings: ${caught}`
  }
})

async function save() {
  if (!settings.value) return
  saving.value = true
  error.value = ''
  success.value = ''
  try {
    await saveMpvSettings({ ...settings.value })
    success.value = 'MPV settings saved. Restart mpv to apply them.'
  } catch (caught) {
    error.value = `Error saving MPV settings: ${caught}`
  } finally {
    saving.value = false
  }
}

function resetToDefaults() {
  settings.value = { ...DEFAULT_MPV_SETTINGS }
  success.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-6 py-4">
    <h1 class="text-xl font-semibold">MPV</h1>

    <UAlert v-if="error" color="error" :title="error" />
    <UAlert v-if="success" color="success" :title="success" />

    <form v-if="settings" class="flex flex-col gap-6" @submit.prevent="save">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section class="flex flex-col gap-3">
          <h2 class="font-medium">Card mining</h2>
          <UFormField label="Deck">
            <UInput v-model="settings.deckName" class="w-full" />
          </UFormField>
          <UFormField label="Note type">
            <UInput v-model="settings.modelName" class="w-full" />
          </UFormField>
          <UFormField label="Tags">
            <UInput v-model="settings.noteTag" class="w-full" />
          </UFormField>
          <USwitch v-model="settings.autoclip" label="Automatically copy subtitles" />
          <UFormField label="Copy method">
            <USelect v-model="settings.autoclipMethod" :items="autoclipMethods" class="w-full" />
          </UFormField>
          <UFormField label="Extra script options" description="One script-option=value per line">
            <UTextarea v-model="settings.extraScriptOpts" placeholder="subs2srs-sentence_field=SentKanji"
              :rows="4" class="w-full" />
          </UFormField>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="font-medium">Playback</h2>
          <USwitch v-model="settings.resumePlayback" label="Resume files where you left off" />
          <UFormField label="Preferred audio and subtitle languages" description="Comma separated, in order">
            <UInput v-model="settings.languages" class="w-full" />
          </UFormField>
          <UFormField label="Subtitle font size">
            <UInputNumber v-model="settings.subFontSize" :min="1" class="w-full" />
          </UFormField>
          <UFormField label="Screenshot folder">
            <UInput v-model="settings.screenshotDirectory" class="w-full" />
          </UFormField>
        </section>
      </div>

      <div class="flex gap-3">
        <UButton type="submit" color="success" :loading="saving">Save</UButton>
        <UButton type="button" color="neutral" variant="subtle" :disabled="saving" @click="resetToDefaults">
          Reset to defaults
        </UButton>
      </div>
    </form>
  </div>
</template>
