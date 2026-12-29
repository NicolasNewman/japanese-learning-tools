# Tauri + Vue + TypeScript

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## Dev ENV Setup
```
npx tauri-plugin-libmpv-api setup-lib
```

The MPV tab also needs:
- libmpv on macOS/Linux (e.g. `brew install mpv`)
- an `mpv` executable for mpvacious to encode card audio and screenshots (on `PATH` on Windows)

mpv only reads the config and scripts bundled from `packages/mpv-scripts`, never your system mpv config.
