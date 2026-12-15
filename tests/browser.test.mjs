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
    const bank = await page.evaluate(() => all);
    assert.equal(new Set(bank.map(item => item.q)).size, 120);
    for (const [n,item] of bank.entries()) {
      assert.equal(item.level, [1,1,2,2,2,3,3,3,4,4][n%10]);
      assert.equal(new Set(item.options).size, 4);
      assert.ok(item.hint && item.hint !== item.explain && !item.hint.includes(item.options[item.correct]),item.q);
    }
    assert.equal(bank.filter(item=>item.refs).length,36);
    assert.equal(new Set(bank.map(item=>item.id)).size,120);
    for (let k=0;k<12;k++) assert.deepEqual(bank.slice(k*10,k*10+10).map((q,i)=>q.refs?i+1:0).filter(Boolean),[4,7,10]);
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
        const law=await page.evaluate(()=>!!current().refs);
        assert.equal(await page.locator('.exam-label').count(),Number(law));
        await options.nth(choice).click();
        if(law){
          const refs=await page.locator('#feedback .rule-links a').evaluateAll(nodes=>nodes.map(a=>a.href));
          assert.ok(refs.length && refs.every(h=>h.startsWith('https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=') && h.includes('&flno=')));
        }
        await page.getByRole('button', { name: /下一步/ }).click();
      }
      assert.match(await page.locator('.score').innerText(), /100 分/);
      assert.match(await page.locator('.reward .exam-label').innerText(), /3 \/ 3.*7 \/ 7/);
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

test('從地圖追問說書人及使用小助手', async()=>{
  const browser=await launch(chromium);
  try {
    const page=await browser.newPage({viewport:{width:360,height:800}});
    await page.goto(origin+'/deluxe/');
    assert.doesNotMatch(await page.locator('body').innerText(),/週任務|週印記/);
    for(let i=0;i<12;i++){
      await page.locator('.case-grid .tile').nth(i).click();
      await page.locator('.reader img').evaluate(image=>image.decode());
      await page.locator('[data-action=nextLine]').click();
      await page.locator('[data-action=nextLine]').click();
      assert.match(await page.locator('.chapter').innerText(),/3 \/ 3/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(i<11) await page.locator('[data-action=home]').click();
    }
    await page.locator('[data-action=start]').click();
    await page.locator('[data-action=question]').click();
    await page.locator('[data-action=reduce]').click();
    await page.locator('[data-action=focusClue]').click();
    assert.equal(await page.locator('.removed').count(),1);
    assert.match(await page.locator('.clue').innerText(),/線索提示/);
    await page.locator('.opts button').filter({hasText:'航空公司通報'}).click();
    assert.equal(await page.locator('.earned').count(),1);
  } finally {await browser.close();}
});

test('逐字對話、跳過、換段、搭檔提示與減少動畫', async () => {
  const browser = await launch(chromium);
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+'/deluxe/');
    await page.locator('.case-grid .tile').first().click();
    await page.locator('.reader.speaking .lit').first().waitFor();
    await page.locator('.reader .answer-note summary').click();
    assert.equal(await page.locator('.typing').count(),0);
    await page.locator('[data-action=nextLine]').click();
    await page.locator('.reader.speaking').waitFor();
    await page.locator('[data-action=start]').click();
    await page.locator('[data-action=question]').click();
    await page.locator('.talk.speaking .lit').first().waitFor();
    const y=await page.locator('.opts').evaluate(el=>el.offsetTop);
    await page.locator('.talk.speaking').screenshot({path:'output/playwright/speaking.png'});
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.opts').evaluate(el=>el.offsetTop),y);
    await page.locator('.whisper > summary').click();
    await page.locator('.whisper .speaking').waitFor();
    await page.locator('.whisper .speaking > div > p').click();
    await page.locator('.opts button').first().click();
    await page.locator('#feedback .speaking').waitFor();
    await page.locator('#feedback .typing').waitFor({state:'detached',timeout:9000});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-action=next]').click();
    assert.equal(await page.locator('.typing').count(),0);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
});

test('答錯後可等台詞結束再展開全文、收合或直接下一步',async()=>{
  const browser=await launch(chromium);
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
    await page.goto(origin+'/deluxe/');
    await page.locator('.case-grid .tile').first().click();
    await page.locator('[data-action=start]').click();
    await page.locator('[data-action=question]').click();
    for(const mode of ['no-preference','reduce']){
      await page.emulateMedia({reducedMotion:mode});
      const [wrong,why]=await page.evaluate(()=>[current().choices.findIndex(c=>!c.correct),current().explain]);
      await page.locator('.opts button').nth(wrong).click();
      const toggle=page.locator('#feedback .answer-note summary');
      const note=page.locator('#feedback .answer-note .reason');
      await toggle.waitFor();
      await page.locator('#feedback .typing').waitFor({state:'detached'});
      assert.equal(await toggle.innerText(),'顯示全文');
      assert.ok(await note.isHidden());
      if(mode==='no-preference'){
        await toggle.click();
        assert.equal(await note.innerText(),why);
        assert.equal(await toggle.innerText(),'收合全文');
        await toggle.click();
        assert.ok(await note.isHidden());
        await toggle.click();
        assert.ok(await note.isVisible());
      }
      await page.locator('[data-action=next]').click();
      assert.equal(await toggle.count(),0);
    }
  }finally{await browser.close();}
});

test('十二案來源、說書人、關卡、搭檔和正誤回饋均可隨時閱讀', {timeout:60000}, async()=>{
  const browser=await launch(chromium);
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await page.goto(origin+'/deluxe/');
    const hosts=['udn.com','www.cna.com.tw','udn.com','www.managertoday.com.tw','dlacp.gov.taipei','news.pts.org.tw','lawplayer.com','www.cna.com.tw','info.tainan.gov.tw','www.motc.gov.tw','www.nexttv.com.tw','www.cna.com.tw'];
    const sources=new Set();
    async function inspect(selector,i){
      const panel=page.locator(selector+' .answer-note').first();
      const toggle=panel.locator('summary');
      assert.equal(await toggle.innerText(),'顯示全文');
      await toggle.click();
      const link=panel.locator('a.original');
      assert.ok(await link.isVisible());
      assert.equal(await link.getAttribute('target'),'_blank');
      const url=new URL(await link.getAttribute('href'));
      assert.equal(url.hostname,hosts[i]);
      assert.match(await panel.locator('.credit').innerText(),/202[46]/);
      assert.equal(await panel.getAttribute('data-reading'),String(i));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await toggle.click();
      assert.ok(await link.isHidden());
      return url.href;
    }
    for(let i=0;i<12;i++){
      await page.locator('.case-grid .tile').nth(i).click();
      sources.add(await inspect('.reader',i));
      if(i<11) await page.locator('[data-action=home]').click();
    }
    assert.equal(sources.size,12);
    await page.locator('[data-action=start]').click();
    await inspect('.talk',11);
    await page.locator('[data-action=question]').click();
    await inspect('.talk',11);
    await page.locator('.whisper > summary').click();
    await inspect('.whisper',11);
    for(const correct of [true,false]){
      const idx=await page.evaluate(ok=>current().choices.findIndex(x=>x.correct===ok),correct);
      await page.locator('.opts button').nth(idx).click();
      await inspect('#feedback',11);
      await page.locator('[data-action=next]').click();
    }
  }finally{await browser.close();}
});

test('新法規仿題與同題號舊錯題分開複習', async()=>{
  const browser=await launch(chromium);
  try{
    const page=await browser.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'});
    await page.goto(origin+'/deluxe/');
    await page.evaluate(()=>{
      localStorage.setItem('tourismRPGPreview',JSON.stringify({best:{0:90},wrong:['0-v4-3','0-exam1-3'],questionVersion:4}));
    });
    await page.reload();
    assert.equal(await page.evaluate(()=>player.best[0]),90);
    await page.locator('[data-action=wrong]').click();
    const types=[];
    for(let i=0;i<2;i++){
      const go=page.locator('[data-action=question]');
      if(await go.count()) await go.click();
      const [id,key]=await page.evaluate(()=>[current().id,current().choices.findIndex(x=>x.correct)]);
      types.push(id);
      await page.locator('.opts button').nth(key).click();
      assert.equal(await page.locator('.rule-links').count(),Number(id.includes('exam')));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.locator('[data-action=next]').click();
    }
    assert.deepEqual(types.sort(),['0-exam1-3','0-v4-3']);
    assert.equal(await page.evaluate(()=>player.wrong.length),0);
  }finally{await browser.close();}
});
