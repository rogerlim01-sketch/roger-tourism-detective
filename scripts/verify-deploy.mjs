import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const [address, expectedCommit] = process.argv.slice(2);
if (!address || !/^[0-9a-f]{40}$/.test(expectedCommit || '')) {
  throw new Error('Usage: node scripts/verify-deploy.mjs <deployment URL> <full Git SHA>');
}
const base = new URL('/', address);
assert.equal(base.protocol, 'https:');
const expected = JSON.parse(await readFile('dist/version.json', 'utf8'));
assert.equal(expected.commit, expectedCommit, 'Build dist from the expected commit before verifying');

async function load(path) {
  const url = new URL(path, base);
  const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(path + ': HTTP ' + response.status);
  return response;
}

const manifest = await (await load('version.json')).json();
assert.deepEqual(manifest, expected, 'Deployment manifest differs from the expected local build');
for (const [path, digest] of Object.entries(expected.files)) {
  const response = await load(path);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, path);
}
console.log('Verified ' + Object.keys(expected.files).length + ' files at ' + base.origin + ' for ' + expectedCommit);
