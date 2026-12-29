import { defineStore } from 'pinia'
import { ref } from 'vue'
import { open } from '@tauri-apps/plugin-dialog'
import { command, destroy, init, listenEvents } from 'tauri-plugin-libmpv-api'
import { buildMpvConfig } from '../lib/mpv/config'
import { loadMpvSettings } from '../lib/mpv/persistence'
import { createPlaybackTracker } from '../lib/mpv/playbackTracker'
import { useMpvHistoryStore } from './mpvHistoryStore'

export type MpvStatus = 'idle' | 'starting' | 'running' | 'stopping'

export const useMpvStore = defineStore('mpv', () => {
  const status = ref<MpvStatus>('idle')
  const mediaFile = ref<string | null>(null)
  const error = ref<string | null>(null)
  const subDelay = ref(0)

  let unlisten: (() => void) | null = null
  let tracker: ReturnType<typeof createPlaybackTracker> | null = null
  // set when mpv quits before start() has finished
  let quitWhileStarting = false

  const loadFile = () => command('loadfile', [mediaFile.value!])

  // the only cleanup path, shared by the Stop button, mpv quitting and failed starts
  const teardown = async (nextStatus: MpvStatus = 'stopping') => {
    status.value = nextStatus
    unlisten?.()
    unlisten = null
    tracker?.close()
    tracker = null
    subDelay.value = 0
    try {
      await destroy()
    } catch (e) {
      error.value = `Failed to stop mpv: ${e}`
    }
    status.value = 'idle'
  }

  const stop = async () => {
    if (status.value === 'running') {
      await teardown()
    }
  }

  const start = async () => {
    if (status.value !== 'idle') return
    status.value = 'starting'
    error.value = null
    quitWhileStarting = false

    try {
      // a webview reload can leave an instance running that we no longer track
      await destroy()
      const [settings] = await Promise.all([loadMpvSettings(), useMpvHistoryStore().load()])
      tracker = createPlaybackTracker(settings, {
        onSubDelay: (delay) => (subDelay.value = delay),
        onError: (message) => (error.value = message)
      })
      unlisten = await listenEvents((event) => {
        if (event.event !== 'shutdown') tracker?.handle(event)
        else if (status.value === 'starting') quitWhileStarting = true
        else void stop()
      })
      await init(await buildMpvConfig(settings))
      if (mediaFile.value && !quitWhileStarting) {
        await loadFile()
      }
    } catch (e) {
      if (!quitWhileStarting) error.value = `Failed to start mpv: ${e}`
      await teardown()
      return
    }

    if (quitWhileStarting) {
      await teardown()
    } else {
      status.value = 'running'
    }
  }

  const setMediaFile = async (path: string) => {
    mediaFile.value = path
    if (status.value !== 'running') return
    try {
      await loadFile()
    } catch (e) {
      error.value = `Failed to load video: ${e}`
    }
  }

  const adjustSubDelay = async (seconds: number) => {
    if (status.value !== 'running') return
    try {
      await command('add', ['sub-delay', seconds])
    } catch (e) {
      error.value = `Failed to adjust subtitle timings: ${e}`
    }
  }

  const selectVideo = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      filters: [{ name: 'Video File', extensions: ['mp4', 'mkv', 'avi', 'mov', 'flv'] }]
    })
    if (path) await setMediaFile(path)
  }

  return { status, mediaFile, error, subDelay, start, stop, selectVideo, setMediaFile, adjustSubDelay }
})
