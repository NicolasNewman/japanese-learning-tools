import GenericStore from '../genericStore'

export type AutoclipMethod = 'clipboard' | 'goldendict' | 'custom_command'

export interface MpvSettings {
  deckName: string
  modelName: string
  noteTag: string
  autoclip: boolean
  autoclipMethod: AutoclipMethod
  /** one `script-option=value` per line */
  extraScriptOpts: string
  languages: string
  subFontSize: number
  screenshotDirectory: string
  resumePlayback: boolean
}

export interface HistoryEntry {
  path: string
  position: number
  duration: number
  subDelay: number
  updatedAt: number
}

export const DEFAULT_MPV_SETTINGS: MpvSettings = {
  deckName: 'Active::Japanese::subs2srs',
  modelName: 'Japanese sentences',
  noteTag: 'subs2srs kanji-first',
  autoclip: true,
  autoclipMethod: 'clipboard',
  extraScriptOpts: '',
  languages: 'ja,jp,jpn,japanese,en,eng,english,English,enUS,en-US',
  subFontSize: 40,
  screenshotDirectory: '~/Pictures/Screenshots/',
  resumePlayback: true
}

const store = new GenericStore<{
  settings: MpvSettings
  history: Record<string, HistoryEntry>
}>('mpv-settings')

export const loadMpvSettings = async (): Promise<MpvSettings> => ({
  ...DEFAULT_MPV_SETTINGS,
  ...(await store.get('settings'))
})

export const saveMpvSettings = (settings: MpvSettings) => store.set('settings', settings)

export const loadHistory = async () => (await store.get('history')) ?? {}

export const saveHistory = (history: Record<string, HistoryEntry>) => store.set('history', history)
