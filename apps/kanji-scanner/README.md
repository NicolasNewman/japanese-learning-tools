# kanji_scanner

A new Flutter project.

## Building

From this directory, trust `.prototools` with `proto trust .prototools`, then
run `proto install flutter`, `proto install jdk`, and `proto install rust`.
Flutter 3.38.2 is installed using a pinned community proto plugin. The Android
SDK and NDK are also required; iOS builds require Xcode and CocoaPods.

From the workspace root, run:

```sh
moon run kanji-scanner:pub-get
moon run kanji-scanner:download-system-dictionary
moon run kanji-scanner:build.apk
moon run kanji-scanner:build.aab
moon run kanji-scanner:build.ipa
```

Artifacts are written to `dist/kanji-scanner`. The existing dictionary download
script requires a POSIX shell, curl, and unzip; native Windows use is unverified.
Run `moon run kanji-scanner:test` to check artifact packaging and
`moon run kanji-scanner:test.dictionary` to test the dictionary download script.
To test Cargokit's Rust toolchain selection, run from
`apps/kanji-scanner/rust_builder/cargokit/build_tool`:

```sh
proto exec flutter -- dart pub get --enforce-lockfile
proto exec flutter -- dart run test test/rust_toolchain_test.dart
```

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Lab: Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Cookbook: Useful Flutter samples](https://docs.flutter.dev/cookbook)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.

https://pub.dev/packages/google_mlkit_text_recognition

```
dart run build_runner watch
flutter_rust_bridge_codegen generate --watch
flutter pub run flutter_launcher_icons

dart run pigeon --input pigeon.dart

adb connect 10.0.0.xxx:yyy
flutter run -d 10.0.0.xxx:yyy
```
