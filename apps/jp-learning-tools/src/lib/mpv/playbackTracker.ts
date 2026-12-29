import { command, getProperty, setProperty, type MpvEvent } from 'tauri-plugin-libmpv-api'
import { useMpvHistoryStore } from '../../store/mpvHistoryStore'
import type { MpvSettings } from './persistence'

const SAVE_INTERVAL_MS = 5000
// files watched past this point start over instead of resuming at the credits
const FINISHED_RATIO = 0.95

interface Playback {
  path: string
  position: number
  duration: number
  subDelay: number
}

/** Follows mpv's events to save watch history and resume files. */
export const createPlaybackTracker = (
  settings: MpvSettings,
  callbacks: {
    onSubDelay: (delay: number) => void
    onError: (message: string) => void
  }
) => {
  const history = useMpvHistoryStore()
  let current: Playback | null = null
  let lastSave = 0
  // bumped whenever the file changes, so slow handlers can tell they are stale
  let generation = 0

  const save = () => {
    if (!current) return
    lastSave = Date.now()
    history.record({ ...current }).catch((error) => {
      callbacks.onError(`Failed to save watch history: ${error}`)
    })
  }

  const close = () => {
    save()
    current = null
    generation++
  }

  const onFileLoaded = async () => {
    const loaded = ++generation
    const path = await getProperty('path', 'string')
    // unavailable for some streams
    const duration = await getProperty('duration', 'double').catch(() => null)
    if (!path || loaded !== generation) return

    const saved = history.get(path)
    const finished = !!saved?.duration && saved.position / saved.duration >= FINISHED_RATIO
    const resumeAt = settings.resumePlayback && saved && !finished ? saved.position : 0

    current = {
      path,
      position: resumeAt,
      duration: duration ?? saved?.duration ?? 0,
      subDelay: saved?.subDelay ?? 0
    }
    save()

    // mpv keeps sub-delay between files, so always reset it
    await setProperty('sub-delay', saved?.subDelay ?? 0)
    if (resumeAt > 0 && loaded === generation) {
      await command('seek', [resumeAt, 'absolute'])
    }
  }

  const handle = (event: MpvEvent) => {
    switch (event.event) {
      case 'file-loaded':
        onFileLoaded().catch((error) => callbacks.onError(`Failed to resume playback: ${error}`))
        break
      case 'end-file':
        close()
        if (event.reason === 'error') callbacks.onError('mpv could not play the file')
        break
      case 'property-change': {
        const { name, data } = event
        if (name === 'sub-delay' && typeof data === 'number') {
          callbacks.onSubDelay(data)
          if (current) current.subDelay = data
          save()
        } else if (name === 'duration' && typeof data === 'number') {
          if (current) current.duration = data
        } else if (name === 'time-pos' && typeof data === 'number') {
          if (!current) return
          current.position = data
          if (Date.now() - lastSave >= SAVE_INTERVAL_MS) save()
        } else if (name === 'pause' && data === true) {
          save()
        }
        break
      }
    }
  }

  return { handle, close }
}
