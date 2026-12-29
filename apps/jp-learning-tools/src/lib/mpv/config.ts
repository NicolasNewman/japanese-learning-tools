import { join, resourceDir } from '@tauri-apps/api/path'
import type { MpvConfig, MpvObservableProperty } from 'tauri-plugin-libmpv-api'
import type { MpvSettings } from './persistence'

export const OBSERVED_PROPERTIES = [
  ['time-pos', 'double', 'none'],
  ['duration', 'double', 'none'],
  ['sub-delay', 'double', 'none'],
  ['pause', 'flag', 'none']
] as const satisfies MpvObservableProperty[]

// these take precedence over script-opts/subs2srs.conf
const buildScriptOpts = (settings: MpvSettings) => {
  const options = new Map([
    ['subs2srs-deck_name', settings.deckName],
    ['subs2srs-model_name', settings.modelName],
    ['subs2srs-note_tag', settings.noteTag],
    ['subs2srs-autoclip', settings.autoclip ? 'yes' : 'no'],
    ['subs2srs-autoclip_method', settings.autoclipMethod]
  ])

  for (const line of settings.extraScriptOpts.split('\n')) {
    const separator = line.indexOf('=')
    if (separator > 0) {
      options.set(line.slice(0, separator).trim(), line.slice(separator + 1).trim())
    }
  }

  const encoder = new TextEncoder()
  return Array.from(options, ([key, value]) =>
    // %n% is mpv's length-prefixed quoting, so values may contain commas
    `${key}=%${encoder.encode(value).length}%${value}`
  ).join(',')
}

export const buildMpvConfig = async (settings: MpvSettings): Promise<MpvConfig> => ({
  observedProperties: OBSERVED_PROPERTIES,
  initialOptions: {
    // Only read the bundled directory, never the system mpv's config or scripts.
    // mpv auto-loads input.conf, scripts/, script-opts/ and fonts/ from it.
    config: 'yes',
    'config-dir': await join(await resourceDir(), 'resources', 'mpv-player'),
    'load-scripts': 'yes',
    // watch_later files live outside config-dir and would be shared with the system mpv
    'resume-playback': 'no',

    // -1 makes mpv open its own window instead of embedding into a Tauri one
    wid: -1,
    'force-window': 'yes',
    'keep-open': 'yes',
    // libmpv disables these by default
    'input-default-bindings': 'yes',
    'input-vo-keyboard': 'yes',
    // replaced by ModernZ
    osc: 'no',

    vo: 'gpu-next',
    hwdec: 'auto-safe',
    alang: settings.languages,
    slang: settings.languages,
    'sub-auto': 'fuzzy',
    'subs-with-matching-audio': 'yes',
    'sub-font-size': settings.subFontSize,
    'screenshot-directory': settings.screenshotDirectory,
    'screenshot-template': '%F_%wHh%wMm%wSs%wTms',
    'screenshot-format': 'jpg',
    'screenshot-jpeg-quality': 90,
    'screenshot-high-bit-depth': 'yes',
    'script-opts': buildScriptOpts(settings)
  }
})
