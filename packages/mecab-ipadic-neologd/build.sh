#!/usr/bin/env bash
set -eu

# Moon forces color in tasks, which makes macOS ls emit escape codes even when
# piped. That breaks the `ls -t` sanity check in the dictionary's configure script.
unset CLICOLOR_FORCE CLICOLOR

project_dir="$(cd "$(dirname "$0")" && pwd)"
workspace_root="$(cd "$project_dir/../.." && pwd)"
source_dir="$project_dir/mecab-ipadic-neologd"
output_dir="$workspace_root/dist/target/mecab-ipadic-neologd"

case "$workspace_root" in
  *[[:space:]]*)
    echo "The upstream installer does not support whitespace in the workspace path." >&2
    exit 1
    ;;
esac

work_dir="$(mktemp -d "$project_dir/.mecab-build.XXXXXXXX")"
trap 'status=$?; if [ "$status" -ne 0 ]; then echo "Build files retained at: $work_dir" >&2; fi' EXIT

cp -RLp "$source_dir/bin" "$source_dir/libexec" "$source_dir/misc" "$source_dir/seed" "$work_dir/"
mkdir -p "$(dirname "$output_dir")"
bash "$work_dir/bin/install-mecab-ipadic-neologd" -y -u -p "$output_dir"
rm -r "$work_dir"
trap - EXIT
