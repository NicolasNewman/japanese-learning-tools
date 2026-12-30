import 'dart:io';

Future<void> packageBuild(String kind, Directory project) async {
  final workspace = project.parent.parent;
  final output = Directory('${workspace.path}/dist/kanji-scanner');
  final source = switch (kind) {
    'apk' => 'app/outputs/flutter-apk/app-release.apk',
    'aab' => 'app/outputs/bundle/release/app-release.aab',
    'ipa' => 'ios',
    _ => throw ArgumentError.value(kind, 'kind', 'Expected apk, aab, or ipa'),
  };

  await output.create(recursive: true);
  if (kind == 'ipa') {
    final result = await Process.run('tar', [
      '-czf',
      '${output.path}/ios_build.tar.gz',
      '-C',
      workspace.path,
      'apps/kanji-scanner/build/$source',
    ]);
    if (result.exitCode != 0) {
      throw ProcessException(
        'tar',
        [],
        result.stderr.toString(),
        result.exitCode,
      );
    }
  } else {
    final artifact = kind == 'apk' ? 'app-release.apk' : 'app-release.aab';
    await File(
      '${project.path}/build/$source',
    ).copy('${output.path}/$artifact');
  }
}

Future<void> main(List<String> args) async {
  if (args.length != 1) {
    throw ArgumentError('Expected one artifact kind: apk, aab, or ipa');
  }
  await packageBuild(args.single, File.fromUri(Platform.script).parent.parent);
}
