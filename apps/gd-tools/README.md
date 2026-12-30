# gd-tools

A set of programs to enhance GoldenDict for immersion learning, written in Rust.

## Overview

gd-tools provides several utilities for language immersion learning with GoldenDict:

- **ankisearch**: Search for words in your Anki collection
- **massif**: Search for words on Massif dictionary
- **images**: Search for images on Bing
- **translate**: Translate text using translation libraries
- **marisa**: Split search strings using MARISA trie
- **mecab**: Split search strings using MeCab
- **strokeorder**: Show stroke order of characters
- **handwritten**: Display handwritten form of characters

## Installation

### Dependencies

- Rust toolchain (cargo, rustc)
- MeCab (for word segmentation)
- MARISA (for trie-based word segmentation)
- ImageMagick (for stroke order and handwritten display)
- Fonts:
  - KanjiStrokeOrders font
  - ArmedLemon font

### Building from source

Install the pinned Rust toolchain by running `proto install rust` from this
directory. Generate the model and tokenizers first as described in
[opus-mt-ja-en](../../packages/opus-mt-ja-en/README.md).

```bash
cargo build --release
```

For release artifacts, run `moon run gd-tools:build.linux`, `build.windows`,
`build.macos`, or `build.macos-intel` (prefixed with `gd-tools:`). Install the
matching Rust target and platform build prerequisites first. Artifacts are
written to `dist/target/gd-tools/`.

## Usage

```bash
gd-tools ACTION [OPTIONS]
```

Where ACTION is one of:

- ankisearch
- massif
- images
- translate
- marisa
- mecab
- strokeorder
- handwritten

Each command has its own options. Use `gd-tools COMMAND --help` for details.

### Examples

Search for a word in Anki:
```bash
gd-tools ankisearch --field-name VocabKanji --word "日本語"
```

Display stroke order of characters:
```bash
gd-tools strokeorder --text "漢字"
```

Search for images:
```bash
gd-tools images --query "東京"
```

## License

This project is licensed under the GNU General Public License v3.0.
