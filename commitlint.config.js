import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

function projectScopes() {
  const output = execFileSync('proto', ['exec', 'moon', '--', 'moon', 'query', 'projects'], {
    cwd: root,
    encoding: 'utf8',
  });
  const { projects } = JSON.parse(output);
  if (!Array.isArray(projects) || projects.length === 0) {
    throw new Error('Moon returned no projects for commit scope validation');
  }

  const scopes = new Set();
  for (const project of projects) {
    if (typeof project.id !== 'string' || typeof project.source !== 'string') {
      throw new Error('Moon returned an invalid project for commit scope validation');
    }
    scopes.add(project.id);
    const manifest = join(root, project.source, 'package.json');
    if (existsSync(manifest)) {
      const { name } = JSON.parse(readFileSync(manifest, 'utf8'));
      if (typeof name === 'string') {
        scopes.add(name.startsWith('@') ? name.split('/')[1] : name);
      }
    }
  }
  return [...scopes].sort();
}

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': () => [2, 'always', projectScopes()],
  },
};
