import 'dart:io';

import 'package:test/test.dart';

import '../tool/package.dart';

void main() {
  late Directory temporary;
  late Directory workspace;
  late Directory project;

  setUp(() async {
    temporary = await Directory.systemTemp.createTemp('kanji-package-');
    workspace = Directory('${temporary.path}/workspace with spaces');
    project = Directory('${workspace.path}/apps/kanji-scanner');
    await project.create(recursive: true);
  });

  tearDown(() async => temporary.delete(recursive: true));

  test('copies Android artifacts to the workspace output', () async {
    for (final (kind, source, artifact) in [
      ('apk', 'app/outputs/flutter-apk', 'app-release.apk'),
      ('aab', 'app/outputs/bundle/release', 'app-release.aab'),
    ]) {
      final file = File('${project.path}/build/$source/$artifact');
      await file.create(recursive: true);
      await file.writeAsString(kind);
      await packageBuild(kind, project);
      expect(
        await File(
          '${workspace.path}/dist/kanji-scanner/$artifact',
        ).readAsString(),
        kind,
      );
    }
  });

  test('fails if the requested build output is missing', () async {
    await expectLater(
      packageBuild('apk', project),
      throwsA(isA<FileSystemException>()),
    );
  });

  test('CLI resolves paths from the project directory', () async {
    final script = File('${project.path}/tool/package.dart');
    await script.parent.create(recursive: true);
    await File('tool/package.dart').copy(script.path);
    final artifact = File(
      '${project.path}/build/app/outputs/flutter-apk/app-release.apk',
    );
    await artifact.create(recursive: true);
    await artifact.writeAsString('apk');
    final result = await Process.run(Platform.resolvedExecutable, [
      script.path,
      'apk',
    ], workingDirectory: temporary.path);
    expect(result.exitCode, 0, reason: result.stderr.toString());
    expect(
      await File(
        '${workspace.path}/dist/kanji-scanner/app-release.apk',
      ).readAsString(),
      'apk',
    );
  });

  test(
    'archives the iOS build with its workspace-relative path',
    () async {
      final file = File('${project.path}/build/ios/Release-iphoneos/app');
      await file.create(recursive: true);
      await file.writeAsString('ios');
      await packageBuild('ipa', project);
      final result = await Process.run('tar', [
        '-tzf',
        '${workspace.path}/dist/kanji-scanner/ios_build.tar.gz',
      ]);
      expect(result.exitCode, 0, reason: result.stderr.toString());
      expect(
        result.stdout,
        contains('apps/kanji-scanner/build/ios/Release-iphoneos/app'),
      );
    },
    skip: Platform.isWindows ? 'iOS packaging runs on macOS' : false,
  );
}
