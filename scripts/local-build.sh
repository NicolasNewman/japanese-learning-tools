#!/bin/bash
if [ -z "$1" ]; then
  echo "Usage: $0 <target_os>"
  exit 1
fi
TARGET_OS=$1
nx run gd-tools:build:$TARGET_OS --skip-nx-cache
nx run gd-sudachi:build:$TARGET_OS --skip-nx-cache
nx run opus-mt-ja-en:build --skip-nx-cache
nx run mecab-ipadic-neologd:build --skip-nx-cache
nx run subs2clipboard-native-messenger:build:$TARGET_OS --skip-nx-cache
nx build kanji-bank-types
nx run jp-learning-tools:build:$TARGET_OS --skip-nx-cache