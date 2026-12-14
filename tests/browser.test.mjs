import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, before, test } from 'node:test';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, webkit } from 'playwright';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
};
const legalReview = JSON.parse(await readFile('docs/legal-review.json', 'utf8'));
const pendingLegalCount = legalReview.items.filter(item => item.status === 'hold').length;
let origin;
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const rules = (await readFile('dist/_redirects', 'utf8')).trim().split('\n').map(line => line.split(/\s+/));
  const rule = rules.find(([from]) => from === pathname);
  if (rule) return response.writeHead(Number(rule[2]), { Location: rule[1] }).end();
  const path = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  try {
    const file = await readFile(resolve('dist', '.' + path));
    response.writeHead(200, {
      'Content-Type': types[path.slice(path.lastIndexOf('.'))] || 'application/octet-stream',
    }).end(file);
  } catch {
    response.writeHead(404).end();
  }
});
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  await mkdir('output/playwright', { recursive: true });
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));

const profiles = [
  ['桌機 Chromium', chromium, { viewport: { width: 1440, height: 900 } }],
  ['手機', webkit, devices['iPhone 13']],
  ['平板', webkit, devices['iPad (gen 7)']],
];
function launch(engine) {
  const executablePath = process.env.LOCAL_CHROMIUM_PATH;
  return executablePath ? chromium.launch({ executablePath, args: ['--disable-dev-shm-usage'] }) :
    engine.launch();
}

for (const [name, engine, device] of profiles) {
  test(name + '：舊網址一律進入豪華版', { timeout: 40_000 }, async () => {
    const browser = await launch(engine);
    try {
      const page = await browser.newPage(device);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const path of ['/', '/index.html', '/rpg-preview.html?v=5', '/rpg-preview?v=5']) {
        assert.equal((await page.goto(origin + path)).status(), 200);
        assert.equal(new URL(page.url()).pathname, '/deluxe/');
        assert.match(await page.title(), /豪華版/);
        assert.equal(await page.locator('.case-grid .tile').count(), 12);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}

test('建置版本資訊與所有交付檔案的雜湊一致', async () => {
  const response = await fetch(origin + '/version.json');
  assert.equal(response.status, 200);
  const version = await response.json();
  assert.match(version.commit, /^[a-f0-9]{40}$/);
  for (const [path, digest] of Object.entries(version.files)) {
    const file = await fetch(origin + '/' + path);
    assert.equal(file.status, 200, path);
    assert.equal(createHash('sha256').update(Buffer.from(await file.arrayBuffer())).digest('hex'), digest, path);
  }
});

for (const [name, engine, device] of profiles) {
  test(name + '：豪華版路線、收藏、法規與體驗版存檔', { timeout: 80_000 }, async () => {
    const browser = await launch(engine);
    try {
      const page = await browser.newPage(device);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400) errors.push(response.status() + ': ' + response.url());
      });
      await page.addInitScript(() => {
        if (!localStorage.getItem('tourismRPGPreview')) {
          localStorage.setItem('tourismRPGPreview', JSON.stringify({
            hero: 1, best: { 1: 60 }, wrong: ['0-v4-0'], sound: false, questionVersion: 4, futureField: 'retained',
          }));
        }
      });
      await page.goto(origin + '/deluxe/');
      assert.equal(await page.locator('.case-grid .tile').count(), 12);
      await page.screenshot({ path: 'output/playwright/' + name + '-home.png', fullPage: true });
      assert.equal(await page.locator('.pin.won').count(), 1);
      await page.locator('.terrain').first().evaluate(img => img.decode());
      assert.equal(await page.locator('.pin').evaluateAll(pins => pins.every(pin => {
        const r = pin.getBoundingClientRect();
        return pin.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) || r.bottom > innerHeight || r.top < 0;
      })),true);
      assert.match(await page.locator('.guild').innerText(), /凱伊.*Lv\. 1/s);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.getByRole('button', { name: '選擇冒險搭檔' }).click();
      assert.equal(await page.locator('.hero-grid .tile').count(), 6);
      await page.screenshot({ path: 'output/playwright/' + name + '-heroes.png', fullPage: true });
      await page.getByRole('button', { name: /露娜 Luna/ }).click();

      for (let index = 0; index < 12; index++) {
        await page.locator('.case-grid .tile').nth(index).click();
        assert.equal(await page.locator('.route li').count(), 4);
        await page.getByRole('button', { name: '返回總部' }).click();
      }

      await page.getByRole('button', { name: /錯題救援 \(1\)/ }).click();
      await page.getByRole('button', { name: '開始調查' }).click();
      await page.getByRole('button', { name: /銀行交易成功明細/ }).click();
      await page.getByRole('button', { name: /下一步/ }).click();
      await page.getByRole('button', { name: '返回總部' }).click();
      assert.equal(await page.getByRole('button', { name: '錯題救援 (0)' }).count(), 1);

      await page.locator('.case-grid .tile').first().click();
      await page.getByRole('button', { name: '接受委託' }).click();
      const answers = await page.evaluate(() => CASES[0].questions.map(question => question.options[question.correct]));
      let checkpoints = 0;
      for (const [position, answer] of answers.entries()) {
        const checkpoint = page.getByRole('button', { name: '開始調查' });
        if (await checkpoint.count()) {
          checkpoints++;
          assert.equal(await page.locator('.route [aria-current="step"]').count(), 1);
          await checkpoint.click();
        }
        assert.match(await page.locator('#app > .row').innerText(), new RegExp((position + 1) + '/10'));
        const option = page.locator('.opts button').filter({ hasText: answer });
        assert.equal(await option.count(), 1);
        await option.click();
        assert.equal(await page.locator('.opts button:disabled').count(), 4);
        await page.getByRole('button', { name: /下一步/ }).click();
      }
      assert.equal(checkpoints, 4);
      assert.match(await page.locator('.reward').innerText(), /100 分/);
      await page.screenshot({ path: 'output/playwright/' + name + '-reward.png', fullPage: true });
      assert.match(await page.locator('.reward').innerText(), /升級至 Lv\. 2/);
      await page.getByRole('button', { name: '返回總部' }).click();
      await page.getByRole('button', { name: '榮耀收藏館' }).click();
      assert.equal(await page.locator('.seal-label').count(), 2);
      assert.equal(await page.locator('.medal').count(), 2);
      await page.getByRole('button', { name: '返回總部' }).click();
      await page.getByRole('button', { name: '法規圖鑑' }).click();
      assert.equal(await page.locator('.dossier').count(), 12);
      await page.locator('.review-question').first().waitFor({ state: 'attached' });
      assert.equal(await page.locator('.review-question').count(), 70);
      assert.ok((await page.locator('#review-status').innerText()).includes(pendingLegalCount + ' 題待核'));
      await page.getByText(/消失的訂房紀錄 · /).click();
      assert.equal(await page.getByRole('link', { name: /臺北市政府法務局訂房爭議/ }).first().isVisible(), true);
      await page.reload();
      assert.match(await page.locator('.guild').innerText(), /露娜.*EXP 160/s);
      const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tourismRPGPreview')));
      assert.equal(stored.futureField, 'retained');
      assert.equal(stored.best[1], 60);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}

test('十二案完整通關、公會總章及隨機挑戰', { timeout: 100_000 }, async () => {
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage();
    await page.goto(origin + '/deluxe/');
    const answers = await page.evaluate(() => CASES.map(record =>
      record.questions.map(question => question.options[question.correct])));
    assert.equal(answers.flat().length, 120);
    const homeButton = page.getByRole('button', { name: '返回總部' });
    for (const [index, caseAnswers] of answers.entries()) {
      await page.locator('.case-grid .tile').nth(index).click();
      await page.getByRole('button', { name: '接受委託' }).click();
      for (const answer of caseAnswers) {
        const checkpoint = page.getByRole('button', { name: '開始調查' });
        if (await checkpoint.count()) await checkpoint.click();
        const options = page.locator('.opts button');
        const labels = await options.allTextContents();
        const choice = labels.findIndex(label => label.slice(2) === answer);
        assert.ok(choice >= 0, answer);
        await options.nth(choice).click();
        await page.getByRole('button', { name: /下一步/ }).click();
      }
      assert.match(await page.locator('.score').innerText(), /100 分/);
      assert.equal(await page.locator('dialog[open]').count(), index === 11 ? 1 : 0);
      if (index === 11) {
        await page.locator('.pause').click();
        assert.equal(await page.locator('.pause').innerText(), '繼續播放');
        await page.locator('.pause').click();
        await page.locator('.memory').waitFor();
        await page.locator('.skip').click();
        assert.equal(await page.locator('.bright').count(), 12);
        assert.match(await page.locator('.award').innerText(), /1200 EXP/);
        await page.locator('.exit').click();
      }
      await homeButton.click();
    }
    assert.match(await page.locator('.guild').innerText(), /Lv\. 13.*EXP 1200.*12\/12/s);
    await page.getByRole('button', { name: '榮耀收藏館' }).click();
    await page.locator('[data-action=replay]').click();
    await page.locator('.exit').click();
    assert.equal(await page.getByText('皇家公會總章 · 七案全破').count(), 1);
    assert.equal(await page.locator('.medal').count(), 13);
    assert.ok(await page.locator('.medal').evaluateAll(images => Promise.all(images.map(
      async image => { await image.decode(); return image.naturalWidth > 0; }
    )).then(results => results.every(Boolean))));
    await homeButton.click();
    await page.getByRole('button', { name: '隨機挑戰' }).click();
    await page.getByRole('button', { name: '開始調查' }).click();
    assert.match(await page.locator('#app > .row').innerText(), /1\/15/);
  } finally {
    await browser.close();
  }
});


test('損毀存檔容錯、原始備份與最新高分保護', { timeout: 60_000 }, async () => {
  const browser = await launch(chromium);
  try {
    for (const value of ['{broken', '[]', '{"hero":"constructor"}', '{"hero":{"toString":3}}']) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(raw => localStorage.setItem('tourismRPGPreview', raw), value);
      await page.goto(origin + '/deluxe/');
      assert.match(await page.locator('.guild').innerText(), /亞瑟/);
      await page.getByRole('button', { name: '選擇冒險搭檔' }).click();
      await page.getByRole('button', { name: /露娜 Luna/ }).click();
      assert.equal(await page.evaluate(() => localStorage.getItem('tourismRPGPreview:before-deluxe')), value);
      assert.deepEqual(errors, []);
      await page.close();
    }
    const page = await browser.newPage();
    await page.goto(origin + '/deluxe/');
    // A storage write can arrive before its cross-tab event is delivered.
    await page.evaluate(() => localStorage.setItem('tourismRPGPreview', JSON.stringify({
      hero: 2, best: { 6: 100 }, futureField: 'newer', questionVersion: 4,
    })));
    await page.getByRole('button', { name: '選擇冒險搭檔' }).click();
    await page.getByRole('button', { name: /露娜 Luna/ }).click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('tourismRPGPreview')));
    assert.equal(saved.best[6], 100);
    assert.equal(saved.futureField, 'newer');
    assert.equal(saved.hero, 4);
  } finally { await browser.close(); }
});

test('關卡離開需確認、重複下一步不跳題', { timeout: 40_000 }, async () => {
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage();
    await page.goto(origin + '/deluxe/');
    await page.locator('.case-grid .tile').first().click();
    await page.getByRole('button', { name: '接受委託' }).click();
    page.once('dialog', dialog => dialog.dismiss());
    await page.getByRole('button', { name: '返回總部' }).click();
    assert.equal(await page.getByRole('button', { name: '開始調查' }).count(), 1);
    await page.getByRole('button', { name: '開始調查' }).click();
    await page.locator('.opts button').first().click();
    await page.evaluate(() => { next(); next(); });
    assert.match(await page.locator('#app > .row').innerText(), /2\/10/);
  } finally { await browser.close(); }
});


test('逐題法規檔案載入失敗可重試且離頁不覆寫', { timeout: 40_000 }, async () => {
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage();
    await page.route('**/deluxe/legal-review.json', route => route.fulfill({ status: 503, body: 'unavailable' }));
    await page.goto(origin + '/deluxe/');
    await page.getByRole('button', { name: '法規圖鑑' }).click();
    await page.getByRole('button', { name: '重新載入查證紀錄' }).waitFor();
    await page.unroute('**/deluxe/legal-review.json');
    await page.getByRole('button', { name: '重新載入查證紀錄' }).click();
    await page.locator('.review-question').first().waitFor({ state: 'attached' });
    assert.equal(await page.locator('.review-question').count(), 70);
    assert.equal(await page.locator('.review-status').filter({ hasText: '待核・未通過' }).count(), pendingLegalCount);
    await page.locator('.dossier > summary').first().click();
    await page.locator('.review-question > summary').first().click();
    assert.match(await page.locator('.review-question').first().innerText(), /事件時點的執照/);
    await page.screenshot({ path: 'output/playwright/legal-review.png', fullPage: true });
    await page.getByRole('button', { name: '返回總部' }).click();
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.route('**/deluxe/legal-review.json', async route => { await pending; await route.continue(); });
    await page.getByRole('button', { name: '法規圖鑑' }).click();
    await page.getByRole('button', { name: '返回總部' }).click();
    release();
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('.case-grid .tile').count(), 12);
    assert.equal(await page.locator('#review-status').count(), 0);
  } finally { await browser.close(); }
});

test('公會遠征可解碼、循環、調整音量，音效獨立且重新整理保留設定', async () => {
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      const original = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        if (this.loop) window.loopSeconds = this.buffer.duration;
        return original.apply(this, args);
      };
    });
    await page.goto(origin + '/deluxe/');
    await page.locator('.case-grid .tile').first().click();
    await page.waitForFunction(() => window.loopSeconds > 59, null, {timeout:10000});
    await page.locator('#volume').fill('22');
    await page.locator('#music').click();
    assert.equal(await page.locator('#effects').innerText(), '音效 開');
    await page.locator('#effects').click();
    await page.reload();
    assert.equal(await page.locator('#volume').inputValue(), '22');
    assert.match(await page.locator('#music').innerText(), /音樂 關/);
    assert.equal(await page.locator('#effects').innerText(), '音效 關');
    await page.locator('#music').click();
    await page.waitForFunction(() => window.loopSeconds > 59, null, {timeout:10000});
  } finally { await browser.close(); }
});

test('週任務答錯重試、17 週印記、舊存檔和全學期動畫', {timeout:90000}, async()=>{
  const browser=await launch(chromium);
  try {
    const page=await browser.newPage({viewport:{width:375,height:820}});
    page.setDefaultTimeout(5500);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('tourismRPGPreview',JSON.stringify({hero:3,best:{0:60,1:70,2:80,3:90,4:100,5:80,6:70,7:80,8:90,9:60,10:70,11:90}})));
    await page.goto(origin+'/deluxe/');
    await page.locator('[data-action=board]').click();
    assert.equal(await page.locator('.weekgrid button').count(),17);
    for(let i=0;i<17;i++){
      await page.locator('.weekgrid button').nth(i).click();
      const answers=await page.evaluate(i=>quest.lesson.slice(3).map(q=>q[1]),i);
      if(i===13){
        await page.locator('[data-action=reduce]').click();
        assert.equal(await page.locator('.removed').count(),1);
        await page.locator('[data-action=focusClue]').click();
        assert.ok(await page.locator('.clue').innerText());
      }
      if(i===0){
        await page.locator(".whisper summary").click();
        assert.equal(await page.locator(".whisper .talk").isVisible(),true);
        await page.locator(".casefile summary").click();
        assert.equal(await page.locator(".casefile a").first().isVisible(),true);
        await page.locator('.opts button').filter({hasText:'營收'}).click();
        await page.locator('[data-action=redo]').click();
      }
      for(const a of answers) {
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        await page.locator('.opts button').filter({hasText:a}).click();
        await page.locator('[data-action=advance]').click();
      }
      if(i===16) {
        await page.locator('.skip').click();
        assert.match(await page.locator('.award').innerText(),/17 週全破/);
        await page.locator('.exit').click();
      }
      await page.locator('[data-action=board]').click();
    }
    await page.reload();
    assert.match(await page.locator('.desk').innerText(),/17\/17/);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
});
