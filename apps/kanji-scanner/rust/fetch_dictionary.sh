#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
cd "$SCRIPT_DIR"

DICT_VERSION=${1:-"latest"}
DICT_TYPE=${2:-"core"}

case "$DICT_VERSION:$DICT_TYPE" in
    *[!a-zA-Z0-9._:-]*|:*|*:)
        echo "Invalid dictionary version or type" >&2
        exit 1
        ;;
esac

DICT_NAME="sudachi-dictionary-${DICT_VERSION}-${DICT_TYPE}"
TEMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/kanji-scanner-dict.XXXXXXXX")
trap 'rm -rf "$TEMP_DIR"' EXIT HUP INT TERM

echo "Downloading a dictionary file \`${DICT_NAME}\` ..."
echo

curl -fL \
    "https://d2ej7fkh96fzlu.cloudfront.net/sudachidict/${DICT_NAME}.zip" \
    -o "$TEMP_DIR/dictionary.zip"

unzip -j "$TEMP_DIR/dictionary.zip" -d "$TEMP_DIR/dictionary"

mv "$TEMP_DIR/dictionary/system_${DICT_TYPE}.dic" resources/system.dic

echo
echo "Placed a dictionary file to \`resources/system.dic\` ."
