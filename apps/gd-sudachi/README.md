# gd-sudachi

A python tool for converting HTML text to HTML supported by the SRS' highlighting feature of subs2clipboard

## Environment Setup

From this directory, install the pinned toolchain with `proto install python`
and `proto install uv`. From the workspace root, run
`moon run gd-sudachi:install` to sync the locked dependencies.

uv manages the project `.venv` and may replace it if its Python version is
incompatible. Back up or move an existing environment before syncing if you
want to keep it. Python downloads by uv are disabled; use proto to install
Python 3.12.7.

Use `moon run gd-sudachi:add -- <package>` or
`moon run gd-sudachi:remove -- <package>` to change dependencies, and
`moon run gd-sudachi:update` to upgrade and sync.
Commit both `pyproject.toml` and `uv.lock` when dependencies or the project
version change. `gd-sudachi:sync` restores the locked environment.

The following packages are required for building locally:
```sh
sudo apt-get install patchelf
```

Build on the target operating system with `moon run gd-sudachi:build.linux`,
`moon run gd-sudachi:build.macos`, or `moon run gd-sudachi:build.windows`.
Pass an optional product version after `--`, for example
`moon run gd-sudachi:build.macos -- --version 1.2.3`.
Apple Silicon builds disable Nuitka's ccache to avoid incompatible x86_64
downloads; repeated builds may take longer.
Nuitka 4.1 or later is required to bundle the proto Python library on macOS;
run `moon run gd-sudachi:install` after updating the lock.

To test locally:
```sh
moon run gd-sudachi:dev -- --help
```