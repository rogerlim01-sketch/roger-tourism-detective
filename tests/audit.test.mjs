import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFile, cp, mkdir, readFile, mkdtemp, rm } from 'node:fs/promises';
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

test('正式建置僅發布豪華版並轉址舊入口', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'tourism-production-'));
  try {
    const source = new URL('../', import.meta.url);
    for (const page of ['_redirects']) {
      await copyFile(new URL(page, source), join(temporary, page));
    }
    await cp(new URL('deluxe/', source), join(temporary, 'deluxe'), { recursive: true });
    await mkdir(join(temporary, 'docs'));
    await copyFile(new URL('docs/legal-review.json', source), join(temporary, 'docs/legal-review.json'));
    execFileSync(process.execPath, [new URL('../scripts/build.mjs', import.meta.url).pathname], {
      cwd: temporary,
      env: { ...process.env, CONTEXT: 'production', COMMIT_REF: 'a'.repeat(40) },
    });
    const version = JSON.parse(await readFile(join(temporary, 'dist/version.json'), 'utf8'));
    for (const file of ['deluxe/index.html', 'deluxe/legal-review.json']) assert.ok(version.files[file]);
    assert.ok(Object.keys(version.files).every(path => path.startsWith('deluxe/')));
    for (const file of ['index.html', 'rpg-preview.html']) {
      await assert.rejects(readFile(join(temporary, 'dist', file)), { code: 'ENOENT' });
    }
    assert.doesNotMatch(await readFile(join(temporary, 'dist/deluxe/index.html'), 'utf8'), /rpg-preview|體驗版/);
    assert.equal(version.commit, 'a'.repeat(40));
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});


test('原始題庫保持既有內容，待核法規阻擋發布', async () => {
  for (const file of ['docs/original-legal-questions.json']) {
    const original = execFileSync('git', ['show', 'd613642e81e6d34685c1ef7f73ba2f7c37209cbf:' + file]);
    assert.deepEqual(await readFile(file), original, file);
  }
  const bank = await readFile('docs/original-legal-questions.json');
  const review = JSON.parse(await readFile('docs/legal-review.json', 'utf8'));
  const audit = JSON.parse(await readFile('docs/legal-recheck-2026-12-14.json', 'utf8'));
  assert.equal(createHash('sha256').update(bank).digest('hex'), audit.originalQuestionBankSha256);
  const held = review.items.filter(item => item.status === 'hold').map(item => item.id);
  assert.deepEqual(review.releaseGate.unresolvedItemIds, held);
  if (held.length) assert.equal(review.releaseGate.all70TripleVerified, false);
});
