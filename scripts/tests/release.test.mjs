import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const tsx = require.resolve('tsx/cli');
const release = fileURLToPath(new URL('../release.ts', import.meta.url));
const sudachi = fileURLToPath(new URL('../../apps/gd-sudachi/', import.meta.url));

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'jlt-release-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.invalid',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.invalid',
  };
  const git = (...args) => execFileSync('git', args, { cwd: root, env, stdio: 'pipe' });
  const writeJson = (path, value) => {
    const absolute = join(root, path);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, JSON.stringify(value));
  };
  git('init', '-q');
  writeJson('package.json', { version: '1.0.0' });
  writeJson('apps/jp-learning-tools/src-tauri/tauri.conf.json', { version: '1.0.0' });
  writeJson('apps/subs2clipboard/package.json', { version: '1.0.0' });
  writeJson('apps/subs2clipboard/manifest.json', { version: '1.0.0' });
  git('add', '.');
  git('-c', 'commit.gpgsign=false', 'commit', '--no-verify', '-qm', 'chore: base');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  return { root, env, git };
}

function generateRelease(root, env) {
  const result = spawnSync(process.execPath, [tsx, release], { cwd: root, env, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return {
    version: JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version,
    notes: readFileSync(join(root, '.changelog/CHANGELOG.md'), 'utf8'),
  };
}

test('unversioned Moon scopes appear in notes and default to a patch release', (t) => {
  const { root, env, git } = fixture(t);
  git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--no-verify', '-qm', 'feat(rdrirs): update parser');
  const { version, notes } = generateRelease(root, env);
  assert.equal(version, '1.0.1');
  assert.match(notes, /## rdrirs\n\n- feat: update parser/);
});

test('versioned scopes still determine release and project versions', (t) => {
  const { root, env, git } = fixture(t);
  git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--no-verify', '-qm', 'feat(subs2clipboard): add feature');
  git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--no-verify', '-qm', 'fix(rdrirs): correct parser');
  const { version, notes } = generateRelease(root, env);
  const project = JSON.parse(readFileSync(join(root, 'apps/subs2clipboard/package.json'), 'utf8'));
  assert.equal(version, '1.1.0');
  assert.equal(project.version, '1.1.0');
  assert.match(notes, /## rdrirs\n\n- fix: correct parser/);
});

test('gd-sudachi releases update the uv lock and fail if it cannot be updated', async (t) => {
  for (const invalid of [false, true]) {
    await t.test(invalid ? 'lock failure stops the release' : 'lock tracks the new version', (t) => {
      const { root, env, git } = fixture(t);
      const projectDir = join(root, 'apps/gd-sudachi');
      mkdirSync(projectDir, { recursive: true });
      for (const file of ['.prototools', 'pyproject.toml', 'uv.lock', 'README.md']) {
        copyFileSync(join(sudachi, file), join(projectDir, file));
      }
      const currentVersion = readFileSync(join(projectDir, 'pyproject.toml'), 'utf8').match(/^version = "(\d+)\.(\d+)\.(\d+)"$/m);
      assert.ok(currentVersion);
      const nextVersion = `${currentVersion[1]}.${currentVersion[2]}.${Number(currentVersion[3]) + 1}`;
      if (invalid) {
        const path = join(projectDir, 'pyproject.toml');
        writeFileSync(path, readFileSync(path, 'utf8').replace('requires-python = ">=3.9"', 'requires-python = "invalid"'));
      }
      git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--no-verify', '-qm', 'fix(gd-sudachi): correct behavior');
      const offlineEnv = { ...env, UV_OFFLINE: '1' };
      if (invalid) {
        const result = spawnSync(process.execPath, [tsx, release], { cwd: root, env: offlineEnv, encoding: 'utf8' });
        assert.notEqual(result.status, 0);
        assert.match(result.stderr, /Error generating release/);
        assert.equal(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, '1.0.0');
      } else {
        generateRelease(root, offlineEnv);
        const project = readFileSync(join(projectDir, 'pyproject.toml'), 'utf8');
        const lock = readFileSync(join(projectDir, 'uv.lock'), 'utf8');
        assert.ok(project.includes(`version = "${nextVersion}"`));
        assert.ok(lock.includes(`name = "gd-sudachi"\nversion = "${nextVersion}"`));
        execFileSync('proto', ['exec', 'python', '--', 'proto', 'run', 'uv', '--', 'lock', '--check', '--python', 'python'], {
          cwd: projectDir, env: offlineEnv, stdio: 'pipe',
        });
      }
    });
  }
});
