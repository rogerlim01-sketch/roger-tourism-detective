import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

test('70 題初核紀錄對應原題、法源及版本', async () => {
  const [rawBank, rawReview, dossier] = await Promise.all([
    readFile('docs/original-legal-questions.json', 'utf8'),
    readFile('docs/legal-review.json', 'utf8'),
    readFile('deluxe/legal-dossier.js', 'utf8'),
  ]);
  const bank = JSON.parse(rawBank);
  const review = JSON.parse(rawReview);
  const sources = runInNewContext(dossier + '\nLEGAL_SOURCES;');
  assert.equal(review.items.length, 70);
  assert.equal(new Set(review.items.map(item => item.id)).size, 70);
  for (const item of review.items) {
    const [record, index] = item.id.split('-').map(Number);
    const question = bank[record - 1].questions[index - 1];
    assert.equal(item.question, question.q);
    assert.equal(item.answer, question.options[question.correct]);
    assert.ok(Object.hasOwn(review.statusDefinitions, item.status));
    assert.ok(item.applicabilityAndExplanation.length > 0);
    assert.ok(item.sources.length > 0);
    for (const id of item.sources) {
      assert.ok(sources[id]?.[1], 'Version metadata: ' + id);
      assert.equal(new URL(sources[id][2]).protocol, 'https:');
    }
  }
});

test('正式建置排除仍在驗收的豪華版', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'tourism-production-'));
  try {
    const source = new URL('../', import.meta.url);
    for (const page of ['index.html', 'rpg-preview.html']) {
      await copyFile(new URL(page, source), join(temporary, page));
    }
    execFileSync(process.execPath, [new URL('../scripts/build.mjs', import.meta.url).pathname], {
      cwd: temporary,
      env: { ...process.env, CONTEXT: 'production', COMMIT_REF: 'a'.repeat(40) },
    });
    const version = JSON.parse(await readFile(join(temporary, 'dist/version.json'), 'utf8'));
    assert.deepEqual(Object.keys(version.files), ['index.html', 'rpg-preview.html']);
    assert.equal(version.commit, 'a'.repeat(40));
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
