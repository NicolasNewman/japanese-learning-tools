# japanese-learning-tools

A collection of tools to aid in Japanese immersion-based learning

## Workspace setup

Install the root toolchains with `proto install`, then run
`proto exec node pnpm -- pnpm install --frozen-lockfile`. Ensure proto is on
your PATH: commit message validation uses the pinned Moon version to accept
project IDs and package names as scopes. Scopes without a configured project
version are included in release notes but do not determine the release bump.

Workspace regression tests and releases that change gd-sudachi also require
its pinned Python and uv. Install them from `apps/gd-sudachi` with
`proto install python` and `proto install uv`.

## Desktop build validation

The manually dispatched **Validate Desktop Builds** workflow builds the
dictionary and desktop installers without publishing a release. Use
`include_linux` (DEB/RPM) and `include_windows` (MSI), both on by default, and
`include_macos` (Apple Silicon DMG), off by default, to choose platforms. With
none selected, only the dictionary is built. Build artifacts are retained
for one day. The workflow reuses the Linux-built dictionary on every platform,
as the release workflow does; it does not verify dictionary runtime behavior.
Once the workflow exists on the default branch, select the branch to validate
when running it from GitHub Actions.

## gd-tools

> A rust port of [gd-tools](https://github.com/Ajatt-Tools/gd-tools) by Ajatt-Tools. 

gd-tools aims to provide a set of programs to enhance GoldenDict for immersion learning.

## subs2clipboard

A Firefox extention which provides 2 features:

1. Automatically copy subtitles from supported streaming services directly to your clipboard (which triggers an automatic search in GoldenDict)
    - Supported services: Jellyfin, YouTube
2. Highlight Kanji on a webpage based on the stages in supported SRS programs (using gd-sudachi)
    - Supported SRS: Anki, WaniKani

> Note: At the moment, I have no desire to support Chrome & Manifest v3.

To build the extension:

```sh
cd apps/subs2clipboard
proto install node
proto install pnpm
proto exec node pnpm -- pnpm install --frozen-lockfile
cd ../..
moon run subs2clipboard:build
```

The unpacked extension and ZIP are written to `dist/subs2clipboard/` and `dist/`,
respectively.

## gd-sudachi

A tool for highlighting Japanese text based on what you know from your SRS

## desktop application

A desktop application which handles automatically seting up gd-tools/subs2clipboard on installation and syncs up your SRS' with subs2clipboard