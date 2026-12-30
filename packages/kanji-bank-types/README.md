# kanji-bank-types

A shared library of types and helpers for kanji bank data.

## Building

From this directory, run `proto install node` and `proto install pnpm`, then
install the workspace dependencies. From the workspace root, run
`moon run kanji-bank-types:build`. The JavaScript and declarations are emitted
to `dist/`.

Run `moon run kanji-bank-types:test` to build and type-check the package exports.
Run `moon run kanji-bank-types:lint` to lint the source.
