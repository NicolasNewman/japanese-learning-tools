#!/bin/bash
if [ -z "$1" ]; then
  echo "Usage: $0 <target_os>"
  exit 1
fi
TARGET_OS=$1
moon run opus-mt-ja-en:build --force
moon run "gd-tools:build.$TARGET_OS" --force
moon run "gd-sudachi:build.$TARGET_OS" --force
moon run mecab-ipadic-neologd:build
moon run "subs2clipboard-native-messenger:build.$TARGET_OS" --force
moon run "jp-learning-tools:build.$TARGET_OS" --force