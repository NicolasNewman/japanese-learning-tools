#!/bin/sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
TEMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/kanji-download-test.XXXXXXXX")
trap 'rm -rf "$TEMP_DIR"' EXIT HUP INT TERM
mkdir -p "$TEMP_DIR/bin" "$TEMP_DIR/rust/resources"
cp "$PROJECT_DIR/rust/fetch_dictionary.sh" "$TEMP_DIR/rust/fetch_dictionary.sh"

cat > "$TEMP_DIR/bin/curl" <<'EOF'
#!/bin/sh
set -eu
if [ "${FAIL_DOWNLOAD:-0}" = 1 ]; then
    exit 22
fi
while [ "$1" != "-o" ]; do shift; done
printf 'zip' > "$2"
EOF
cat > "$TEMP_DIR/bin/unzip" <<'EOF'
#!/bin/sh
set -eu
if [ "${FAIL_UNZIP:-0}" = 1 ]; then
    exit 1
fi
while [ "$1" != "-d" ]; do shift; done
mkdir -p "$2"
printf 'dictionary' > "$2/system_core.dic"
EOF
chmod +x "$TEMP_DIR/bin/curl" "$TEMP_DIR/bin/unzip"
PATH="$TEMP_DIR/bin:$PATH"
export PATH
cd "$TEMP_DIR/rust"

sh fetch_dictionary.sh
test "$(cat resources/system.dic)" = dictionary
printf 'existing' > resources/system.dic
if FAIL_DOWNLOAD=1 sh fetch_dictionary.sh; then
    echo "Download failure was not propagated" >&2
    exit 1
fi
test "$(cat resources/system.dic)" = existing
if FAIL_UNZIP=1 sh fetch_dictionary.sh; then
    echo "Unzip failure was not propagated" >&2
    exit 1
fi
test "$(cat resources/system.dic)" = existing
if sh fetch_dictionary.sh '../invalid'; then
    echo "Invalid version was accepted" >&2
    exit 1
fi
echo "Dictionary download tests passed"
