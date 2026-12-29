<script setup lang="ts">
import MpvKey from './MpvKey.vue'

interface Binding {
  keys: string[]
  description: string
}

const globalBindings: { title: string, bindings: Binding[] }[] = [
  {
    title: 'Menu:',
    bindings: [{ keys: ['a'], description: 'Open advanced menu.' }]
  },
  {
    title: 'Enable\\Disable animation:',
    bindings: [{ keys: ['Ctrl+g'], description: 'If animation is enabled, animated snapshots will be generated instead of static images. Animated snapshot are like GIFs (just in a different format) and will capture the video from the start to the end times selected.' }]
  },
  {
    title: 'Make a card:',
    bindings: [{ keys: ['Ctrl+n'], description: "Export a card with the currently visible subtitle line on the front. Use this when your subs are well-timed, and the target sentence doesn't span multiple subs." }]
  },
  {
    title: 'Quick card creation:',
    bindings: [
      { keys: ['g'], description: 'Quick card creation menu.' },
      { keys: ['Alt+g'], description: 'Quick card creation, card selection menu.' }
    ]
  },
  {
    title: 'Update the selected cards:',
    bindings: [
      { keys: ['Ctrl+b'], description: 'Append to the media fields of the selected Anki cards.' },
      { keys: ['Ctrl+Shift+b'], description: 'Overwrite media fields of the selected Anki cards.' }
    ]
  },
  {
    title: 'Update the last card:',
    bindings: [
      { keys: ['Ctrl+m'], description: 'Append to the media fields of the newly added Anki card.' },
      { keys: ['Ctrl+Shift+m'], description: 'Overwrite media fields of the newly added Anki card.' }
    ]
  },
  {
    title: 'Clipboard:',
    bindings: [
      { keys: ['Ctrl+c'], description: 'Copy current subtitle string to the system clipboard.' },
      { keys: ['Ctrl+t'], description: 'Toggle automatic copying of subtitles to the clipboard.' }
    ]
  },
  {
    title: 'Seeking:',
    bindings: [
      { keys: ['Shift+h', 'Shift+l'], description: 'Seek to the previous or the next subtitle.' },
      { keys: ['Alt+h', 'Alt+l'], description: 'Seek to the previous, or the next subtitle, and pause.' },
      { keys: ['Ctrl+h'], description: 'Seek to the start of the currently visible subtitle. Use it if you missed something.' },
      { keys: ['Ctrl+Shift+h'], description: 'Replay current subtitle line, and pause.' },
      { keys: ['Ctrl+Shift+l'], description: 'Play until the end of the next subtitle, and pause. Useful for beginners who need to look up words in each and every dialogue line.' }
    ]
  },
  {
    title: 'Secondary subtitles:',
    bindings: [
      { keys: ['Ctrl+v'], description: 'Toggle visibility.' },
      { keys: ['Ctrl+k'], description: "Switch to the previous subtitle if it's not already selected." },
      { keys: ['Ctrl+j'], description: "Switch to the next subtitle if it's not already selected." }
    ]
  }
]

const selectionBindings: Binding[] = [
  { keys: ['i'], description: 'Cycle between display modes.' },
  { keys: ['v'], description: 'Open subtitle selection menu. Upon exit, this menu exports selected subtitles into Advanced menu.' },
  { keys: ['f'], description: 'Increment number of cards to update. Only affects note updating, including quick card creation. The number of cards to update is reset to 1 upon updating a note.' },
  { keys: ['shift+f'], description: 'Decrement number of cards to update.' },
  { keys: ['c'], description: 'Interactive subtitle selection. The range of the currently displayed subtitle line is selected. The selection then grows both ways based on the following displayed lines. It does nothing if there are no subs on screen.' },
  { keys: ['shift+s'], description: 'Set the start time to the current sub. The selection then grows forward based on the following displayed lines. The default selection spans across the range of the currently displayed subtitle line.' },
  { keys: ['shift+e'], description: 'Set the end time to the current sub. The selection then grows backward based on the following displayed lines. The default selection spans across the range of the currently displayed subtitle line.' }
]

const adjustmentBindings: Binding[] = [
  { keys: ['r'], description: 'Forget all previously saved timings and associated dialogs.' },
  { keys: ['z', 'Shift+z'], description: 'Adjust subtitle delay.' }
]

const manualBindings: Binding[] = [
  { keys: ['s'], description: 'Set the start time. The selection then grows forward based on the following displayed lines. The default selection spans across the selected start point and the end of the subtitle line.' },
  { keys: ['e'], description: 'Set the end time. The selection then grows backward based on the following displayed lines. The default selection spans across the selected end point and the start of the subtitle line.' }
]
</script>

<template>
  <div class="space-y-6">
    <section>
      <h3 class="mb-4 text-xl font-semibold">Global bindings</h3>

      <div class="space-y-4">
        <div v-for="group in globalBindings" :key="group.title">
          <h4 class="mb-2 font-semibold">{{ group.title }}</h4>
          <ul class="ml-2 list-inside list-disc space-y-2">
            <li v-for="binding in group.bindings" :key="binding.description">
              <template v-for="(key, index) in binding.keys" :key="key">
                <template v-if="index > 0"> and </template>
                <MpvKey>{{ key }}</MpvKey>
              </template>
              - {{ binding.description }}
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section>
      <h3 class="mb-4 text-xl font-semibold">Menu options</h3>

      <p class="mb-4">Advanced menu has the following options:</p>

      <ul class="ml-2 list-inside list-disc space-y-3">
        <li v-for="binding in selectionBindings" :key="binding.description">
          <MpvKey>{{ binding.keys[0] }}</MpvKey>
          - {{ binding.description }}
        </li>
      </ul>

      <p class="my-3">
        Then seek with <MpvKey>Shift+h</MpvKey> and <MpvKey>Shift+l</MpvKey> to the previous/next line that you want to
        add. Press <MpvKey>n</MpvKey> to make the card.
      </p>

      <ul class="ml-2 list-inside list-disc space-y-3">
        <li v-for="binding in adjustmentBindings" :key="binding.description">
          <template v-for="(key, index) in binding.keys" :key="key">
            <template v-if="index > 0"> and </template>
            <MpvKey>{{ key }}</MpvKey>
          </template>
          - {{ binding.description }}
        </li>
      </ul>

      <p class="my-3">If above fails, you have to manually set timings.</p>

      <ul class="ml-2 list-inside list-disc space-y-3">
        <li v-for="binding in manualBindings" :key="binding.description">
          <MpvKey>{{ binding.keys[0] }}</MpvKey>
          - {{ binding.description }}
        </li>
      </ul>

      <p class="mt-3">Then, as earlier, press <MpvKey>n</MpvKey> to make the card.</p>
    </section>
  </div>
</template>
