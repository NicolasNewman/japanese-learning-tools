import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve('@commitlint/cli')), 'cli.js');
const root = fileURLToPath(new URL('../..', import.meta.url));

function lint(message, env = process.env) {
  return spawnSync(process.execPath, [cli], {
    cwd: root,
    encoding: 'utf8',
    env,
    input: `${message}\n`,
  });
}

test('accepts Moon project scopes and unscoped messages', () => {
  for (const message of ['fix(gd-sudachi): correct behavior', 'chore: update tooling']) {
    const result = lint(message);
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});

test('accepts package-name aliases', {
  skip: !existsSync(join(root, 'packages/tauri-plugin-libmpv/package.json')),
}, () => {
  const result = lint('fix(tauri-plugin-libmpv-api): correct behavior');
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('rejects unknown scopes', () => {
  const result = lint('fix(not-a-project): correct behavior');
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /scope-enum/);
});

test('fails when proto is unavailable', () => {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.toLowerCase() === 'path') delete env[key];
  }
  env.PATH = '';
  const result = lint('fix(gd-sudachi): correct behavior', env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /proto.*ENOENT/);
});
