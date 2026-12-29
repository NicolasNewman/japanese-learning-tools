<script setup lang="ts">
import MpvKey from './MpvKey.vue'

const code = 'rounded bg-elevated px-1.5 py-0.5 font-mono text-sm'
const link = 'text-primary underline hover:text-primary/75'
</script>

<template>
  <!-- links need target="_blank" so Tauri's opener plugin opens them in the system browser -->
  <div class="space-y-8">
    <section>
      <h2 class="mb-4 text-2xl font-bold">Make a simple sentence card</h2>

      <p class="mb-4">
        To make a card from the currently visible subtitle line, press <MpvKey>Ctrl+n</MpvKey>.
      </p>

      <p class="mb-2">To make a card from two or more subtitle lines:</p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>Press <MpvKey>a</MpvKey> to open advanced menu.</li>
        <li>Press <MpvKey>c</MpvKey> to start interactive selection.</li>
        <li>Seek to the previous/next subtitle with <MpvKey>Shift+h</MpvKey> and <MpvKey>Shift+l</MpvKey>.</li>
        <li>Press <MpvKey>n</MpvKey> to create a new card.</li>
      </ol>

      <p class="mb-2">
        After the card is created, you can find it by typing <code :class="code">added:1</code> in the Anki Browser. The
        card doesn't contain dictionary definitions. You need to add them yourself afterward, using software like
        GoldenDict, Qolibri, etc.
      </p>
    </section>

    <section>
      <h2 class="mb-4 text-2xl font-bold">Quick Card Creation</h2>

      <p class="mb-4">
        The goal of the quick card creation menu is to streamline a specific flow for media with
        <strong>well-timed subtitles</strong>:
      </p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>
          Add a new note to Anki via
          <ULink raw to="https://tatsumoto.neocities.org/blog/setting-up-goldendict.html" target="_blank" :class="link">
            GoldenDict</ULink>,
          <ULink raw to="https://tatsumoto.neocities.org/blog/setting-up-yomichan.html" target="_blank" :class="link">
            Rikaitan</ULink>
          or any other tool that works with AnkiConnect.
        </li>
        <li>Update the note via mpvacious.</li>
      </ol>

      <p class="mb-4">
        To update the most recently added card from the currently visible subtitle line, press <MpvKey>gg</MpvKey>.
      </p>

      <p class="mb-2">To make a card from two or more subtitle lines:</p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>Press <MpvKey>g</MpvKey> to open the quick card creation menu.</li>
        <li>
          Press any number <MpvKey>[2-9]</MpvKey>. This number corresponds to the number of lines to create the card
          from.
        </li>
      </ol>

      <p class="mb-4">
        Note: <MpvKey>g1</MpvKey> is also valid. However, <MpvKey>gg</MpvKey> is an additional bind to further streamline
        the most common scenario.
      </p>

      <p class="mb-4">For example, <MpvKey>g2</MpvKey> creates a card using 2 subtitle lines.</p>

      <p class="mb-2">Like the advanced menu, you can also update multiple cards:</p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>Press <MpvKey>Alt+g</MpvKey> to select the number of cards for quick card creation.</li>
        <li>Press any number <MpvKey>[2-9]</MpvKey>. This number corresponds to the number of cards to update.</li>
        <li>Press any number <MpvKey>[1-9]</MpvKey> again. This is the number of lines.</li>
      </ol>

      <p class="mb-4">
        Note: upon completing the note update, the selected number of cards resets back to the default of one.
      </p>

      <p class="mb-4">
        For example, <MpvKey>(Alt+g)22</MpvKey> would update the last 2 notes using 2 subtitle lines.
      </p>
    </section>

    <section>
      <h2 class="mb-4 text-2xl font-bold">Modifying cards added with GoldenDict</h2>

      <p class="mb-4">You can add a card first using GoldenDict, and then append an audio clip and a picture to it.</p>

      <p class="mb-4">
        <strong>Note:</strong> the only version of GoldenDict that can create Anki cards with configurable fields is
        <ULink raw to="https://github.com/xiaoyifang/goldendict-ng" target="_blank" :class="link">
          xiaoyifang's goldendict</ULink>. Read
        <ULink raw to="https://tatsumoto-ren.github.io/blog/setting-up-goldendict.html" target="_blank" :class="link">
          Setting up GoldenDict</ULink>
        and
        <ULink raw to="https://github.com/xiaoyifang/goldendict-ng/blob/staged/website/docs/topic_anki.md"
          target="_blank" :class="link">
          How to connect with Anki</ULink>
        if you are new to GoldenDict.
      </p>

      <p class="mb-2">
        To send subtitles from <code :class="code">mpv</code> directly to GoldenDict, append the following line to
        <code :class="code">subs2srs.conf</code>:
      </p>

      <pre
        class="mb-4 overflow-x-auto rounded bg-elevated p-4"><code class="font-mono text-sm">autoclip_method=goldendict</code></pre>

      <p class="mb-4">
        <strong>Note:</strong> If <code :class="code">goldendict</code> is not in the PATH, you have to
        <ULink raw to="https://wiki.archlinux.org/title/Environment_variables#Per_user" target="_blank" :class="link">
          add it to the PATH</ULink>.
      </p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>Press <MpvKey>a</MpvKey> to open <code :class="code">advanced menu</code>.</li>
        <li>Press <MpvKey>t</MpvKey> to toggle the <code :class="code">autoclip</code> option.</li>
      </ol>

      <p class="mb-4">
        Now as subtitles appear on the screen, they will be immediately sent to GoldenDict instead of the system
        clipboard.
      </p>

      <ol class="mb-4 ml-2 list-inside list-decimal space-y-2">
        <li>Open GoldenDict.</li>
        <li>Play a video in <code :class="code">mpv</code>.</li>
        <li>
          When you find an unknown word, select the definition text, right-click and select "send word to anki" to make a
          card, or press <MpvKey>Ctrl</MpvKey>+<MpvKey>Shift</MpvKey>+<MpvKey>N</MpvKey>.
        </li>
        <li>
          If you have the
          <ULink raw to="https://github.com/Ajatt-Tools/mpvacious#new-note-timer" target="_blank" :class="link">
            new note timer</ULink>
          enabled, mpvacious will automatically add media to your card.
          <br><br>
          Otherwise, go back to mpv and add an image and an audio clip to the card you've just made by pressing
          <MpvKey>m</MpvKey> while the <code :class="code">advanced menu</code> is open. Pressing <MpvKey>Shift+m</MpvKey>
          will overwrite any existing data in media fields.
        </li>
      </ol>

      <div class="my-6">
        <ULink raw to="https://github.com/Ajatt-Tools/mpvacious/assets/69171671/0fc02d24-d320-4d2c-b7a9-cb478e9f0067"
          target="_blank" :class="[link, 'break-all']">
          https://github.com/Ajatt-Tools/mpvacious/assets/69171671/0fc02d24-d320-4d2c-b7a9-cb478e9f0067
        </ULink>
      </div>

      <p class="mb-4">
        Don't forget to set the right timings and join lines together if the sentence is split between multiple subs. To
        do it, enter interactive selection by pressing <MpvKey>c</MpvKey> and seek to the next or previous subtitle.
      </p>

      <p>
        To pair Mecab and GoldenDict, install
        <ULink raw to="https://github.com/Ajatt-Tools/gd-tools" target="_blank" :class="link">gd-tools</ULink>.
      </p>
    </section>
  </div>
</template>
