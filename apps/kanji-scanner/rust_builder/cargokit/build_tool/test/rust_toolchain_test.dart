import 'package:build_tool/src/builder.dart';
import 'package:build_tool/src/cargo.dart';
import 'package:build_tool/src/options.dart';
import 'package:build_tool/src/rustup.dart';
import 'package:build_tool/src/target.dart';
import 'package:build_tool/src/util.dart';
import 'package:test/test.dart';

void main() {
  late List<TestRunCommandArgs> commands;

  setUp(() {
    commands = [];
    testRunCommandOverride = (args) {
      commands.add(args);
      if (args.arguments.join(' ') == 'toolchain list') {
        return TestRunCommandResult(
          stdout: 'stable-host (default)\n1.98.1-host\n',
        );
      }
      if (args.arguments.join(' ') == 'show active-toolchain') {
        return TestRunCommandResult(
          stdout: '1.98.1-host (overridden by rust-toolchain.toml)\n',
        );
      }
      if (args.arguments.take(2).join(' ') == 'target list') {
        return TestRunCommandResult(stdout: 'host\n');
      }
      return TestRunCommandResult();
    };
  });

  tearDown(() => testRunCommandOverride = null);

  test('uses the project toolchain when preparing and building a target',
      () async {
    final builder = RustBuilder(
      target: Target(rust: 'aarch64-linux-android'),
      environment: BuildEnvironment(
        configuration: BuildConfiguration.release,
        crateOptions: CargokitCrateOptions(),
        targetTempDir: 'target',
        manifestDir: '/project/rust',
        crateInfo: CrateInfo(packageName: 'example'),
        isAndroid: false,
      ),
    );

    builder.prepare(Rustup());
    await builder.build();

    final active = commands.singleWhere(
      (command) => command.arguments.join(' ') == 'show active-toolchain',
    );
    expect(active.workingDirectory, '/project/rust');
    expect(
      commands.any((command) =>
          command.arguments.join(' ') ==
          'target add --toolchain 1.98.1-host aarch64-linux-android'),
      isTrue,
    );
    expect(
      commands.where((command) =>
          command.arguments.take(2).join(' ') == 'toolchain install'),
      isEmpty,
    );
    expect(
      commands.any((command) =>
          command.arguments.take(4).join(' ') == 'run 1.98.1-host cargo build'),
      isTrue,
    );
  });
}
