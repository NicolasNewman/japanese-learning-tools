#!/usr/bin/env bash
set -eu

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
temp_dir="$(mktemp -d /tmp/mecab-moon-test.XXXXXXXX)"
trap 'rm -rf "$temp_dir"' EXIT

fixture="$temp_dir/packages/mecab-ipadic-neologd"
mkdir -p "$fixture/mecab-ipadic-neologd/bin" "$fixture/mecab-ipadic-neologd/libexec" \
  "$fixture/mecab-ipadic-neologd/misc" "$fixture/mecab-ipadic-neologd/seed" \
  "$fixture/mecab-ipadic-neologd/build"
touch "$fixture/mecab-ipadic-neologd/build/existing"
cp "$project_dir/build.sh" "$fixture/build.sh"
cat > "$fixture/mecab-ipadic-neologd/bin/install-mecab-ipadic-neologd" <<'EOF'
#!/usr/bin/env bash
set -eu
test -z "${CLICOLOR_FORCE:-}${CLICOLOR:-}"
printf '%s\n' "$@" > "$TEST_ARG_LOG"
cd "$(dirname "$0")/.."
pwd > "$TEST_WORK_LOG"
test -d libexec && test -d misc && test -d seed
mkdir -p "$(dirname "$0")/../build"
if [ "${TEST_FAIL:-0}" = 1 ]; then
  touch build/failed
  exit 42
fi
EOF

export TEST_ARG_LOG="$temp_dir/args"
export TEST_WORK_LOG="$temp_dir/work"
export CLICOLOR_FORCE=3 CLICOLOR=3
bash "$fixture/build.sh"
printf '%s\n' -y -u -p "$temp_dir/dist/target/mecab-ipadic-neologd" > "$temp_dir/expected"
diff -u "$temp_dir/expected" "$TEST_ARG_LOG"
work_dir="$(cat "$TEST_WORK_LOG")"
test ! -e "$work_dir"
test -f "$fixture/mecab-ipadic-neologd/build/existing"
bash "$fixture/build.sh"
test ! -e "$(cat "$TEST_WORK_LOG")"
test -f "$fixture/mecab-ipadic-neologd/build/existing"

mv "$fixture/mecab-ipadic-neologd/build" "$temp_dir/original-build"
mkdir "$temp_dir/linked-build"
touch "$temp_dir/linked-build/existing"
ln -s "$temp_dir/linked-build" "$fixture/mecab-ipadic-neologd/build"
bash "$fixture/build.sh"
test -L "$fixture/mecab-ipadic-neologd/build"
test -f "$temp_dir/linked-build/existing"
rm "$fixture/mecab-ipadic-neologd/build"
mv "$temp_dir/original-build" "$fixture/mecab-ipadic-neologd/build"

if TEST_FAIL=1 bash "$fixture/build.sh" 2>"$temp_dir/error"; then
  echo "Installer failure should be propagated" >&2
  exit 1
else
  status=$?
fi
test "$status" -eq 42
work_dir="$(cat "$TEST_WORK_LOG")"
test -f "$work_dir/build/failed"
test -f "$fixture/mecab-ipadic-neologd/build/existing"
grep -Fq "Build files retained at: $work_dir" "$temp_dir/error"

space_fixture="$temp_dir/path with spaces/packages/mecab-ipadic-neologd"
mkdir -p "$space_fixture"
cp "$project_dir/build.sh" "$space_fixture/build.sh"
if bash "$space_fixture/build.sh" 2>"$temp_dir/error"; then
  echo "Workspace paths with whitespace should be rejected" >&2
  exit 1
fi
grep -q "does not support whitespace" "$temp_dir/error"
echo "Dictionary build wrapper tests passed"
