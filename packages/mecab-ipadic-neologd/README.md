Submodule for building [mecab-ipadic-neologd](https://github.com/neologd/mecab-ipadic-neologd)

```sh
git submodule init
git submodule update
```

## Building

Install the system dependencies below and run
`moon run mecab-ipadic-neologd:build` from the workspace root. The dictionary is
written to `dist/target/mecab-ipadic-neologd`.

The build uses the checked-out submodule revision rather than updating it. The
upstream Bash installer downloads its source dictionary and requires a workspace
path without whitespace. Each build uses an isolated copy of the checked-out
sources and leaves any existing submodule `build` directory untouched. If a
build fails, its temporary directory is retained and its path is printed for
inspection. Successful builds remove their temporary directory.

The release workflow builds the dictionary on Linux and distributes the
resulting artifact to the desktop jobs. Native Windows builds are not verified.
Run `moon run mecab-ipadic-neologd:test` to test the build wrapper.

## Dependencies
### Ubuntu
```sh
sudo aptitude install mecab libmecab-dev mecab-ipadic-utf8 git make curl xz-utils file
```

### Fedora/RHEL/CentOS
```sh
sudo dnf install mecab mecab-devel mecab-ipadic git make curl xz file
```

### Other

See mecab-ipadic-neologd's [README](https://github.com/neologd/mecab-ipadic-neologd?tab=readme-ov-file#examples) for other distros