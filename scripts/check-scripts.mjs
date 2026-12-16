// Vite copies demos verbatim; TypeScript and the production build do not parse them.
import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

async function scripts(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const children = await Promise.all(entries.map(entry => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? scripts(path) : /\.(?:mjs|js)$/.test(entry.name) ? [path] : [];
  }));
  return children.flat();
}

const root = resolve(import.meta.dirname, '..');
const files = ['vite.config.mjs', ...(await Promise.all(['src', 'public/demos', 'scripts', 'tests']
  .map(path => scripts(resolve(root, path))))).flat()];
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`JavaScript syntax: ${files.length} files checked`);
