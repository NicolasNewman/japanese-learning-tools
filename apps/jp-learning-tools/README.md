# Tauri + Vue + TypeScript

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## Dev ENV Setup

Install the project's toolchains from this directory:

```sh
proto install node
proto install pnpm
proto install rust
proto exec node pnpm -- pnpm install --frozen-lockfile
```

Install Node and pnpm from `packages/kanji-bank-types` as well. From the
workspace root, run `moon run jp-learning-tools:setup-deps` to download the
libmpv wrapper, then `moon run jp-learning-tools:dev` for development. The
setup command can overwrite an existing wrapper in `src-tauri/lib`.

Use `moon run jp-learning-tools:frontend` for the frontend, or
`moon run jp-learning-tools:build.linux`,
`moon run jp-learning-tools:build.windows`, or
`moon run jp-learning-tools:build.macos` for DEB/RPM, MSI, or DMG bundles
respectively. Tauri requires the relevant
platform SDKs, the dictionary and sidecar binaries referenced by
`src-tauri/tauri.conf.json`, and initialized git submodules. Bundles are
written under `dist/target/release/bundle`.

The MPV tab also needs:
- libmpv on macOS/Linux (e.g. `brew install mpv`); on macOS the app also searches `/opt/homebrew/lib`
- an `mpv` executable for mpvacious to encode card audio and screenshots (on `PATH` on Windows)

On startup the app registers the subs2clipboard native messaging host with
Firefox by writing its manifest. On Windows the MSI also adds the registry key
pointing Firefox to that manifest, so registration needs an installed build.

mpv only reads the config and scripts bundled from `packages/mpv-scripts`, never your system mpv config.
