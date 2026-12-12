import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, webkit } from 'playwright';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};
let origin;
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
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
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));

const profiles = [
  ['桌機 Chromium', chromium, { viewport: { width: 1440, height: 900 } }],
  ['手機 WebKit', webkit, devices['iPhone 13']],
  ['平板 WebKit', webkit, devices['iPad (gen 7)']],
];
for (const [name, engine, device] of profiles) {
  test(name + '：原站、體驗版與答題', { timeout: 40_000 }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage(device);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      assert.equal((await page.goto(origin + '/')).status(), 200);
      assert.match(await page.locator('h1').innerText(), /觀光事件偵探社/);
      assert.equal((await page.goto(origin + '/rpg-preview.html?v=5')).status(), 200);
      assert.equal(await page.locator('.case-no').count(), 7);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.getByRole('button', { name: /選擇冒險搭檔/ }).click();
      assert.equal(await page.locator('.tile').count(), 6);
      await page.locator('.tile').nth(2).click();
      await page.getByRole('button', { name: /接受委託 · 10題/ }).first().click();
      await page.getByRole('button', { name: '接受委託', exact: true }).click();
      assert.equal(await page.locator('.opts button').count(), 4);
      await page.locator('.opts button').first().click();
      await page.getByRole('button', { name: /下一步/ }).click();
      assert.match(await page.locator('#app').innerText(), /2\/10/);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
