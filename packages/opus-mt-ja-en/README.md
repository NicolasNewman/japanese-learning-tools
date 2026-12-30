# opus-mt-ja-en

Generates the model and tokenizers used by `gd-tools`.

From this directory, install the pinned Python and Poetry versions with:

```sh
proto install python
proto install poetry
```

From the workspace root, install dependencies and build the artifacts with:

```sh
moon run opus-mt-ja-en:install
moon run opus-mt-ja-en:build
```

The build downloads the model and tokenizer files from Hugging Face and writes
the artifacts to `dist/`. Run `moon run opus-mt-ja-en:lock` to update the lock
file without upgrading existing dependencies.
