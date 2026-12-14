import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const files = [];
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.isFile()) files.push(path);
  }
}

files.push('index.html', 'rpg-preview.html');
if (process.env.CONTEXT !== 'production') {
  await collect('deluxe');
}

const commit = process.env.COMMIT_REF || process.env.GITHUB_SHA ||
  execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error('Expected a full Git commit SHA');

const version = { commit, files: {} };
const generated = process.env.CONTEXT !== 'production'
  ? { 'deluxe/legal-review.json': 'docs/legal-review.json' } : {};
await rm('dist', { recursive: true, force: true });
for (const file of files.sort()) {
  const target = join('dist', file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(file, target);
  version.files[file] = createHash('sha256').update(await readFile(target)).digest('hex');
}
for (const [target, source] of Object.entries(generated)) {
  await copyFile(source, join('dist', target));
  version.files[target] = createHash('sha256').update(await readFile(source)).digest('hex');
}
await writeFile('dist/version.json', JSON.stringify(version, null, 2) + '\n');
