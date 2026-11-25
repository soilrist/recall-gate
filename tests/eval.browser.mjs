// 브라우저 확인 — `node tests/eval.browser.mjs`. eval.html 이 data/*.json 에서 표를 그리는지, 360px 에서 넘치지 않는지 본다.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try { const p = req.url.split('?')[0]; const b = await readFile(join(root, p)); res.writeHead(200, { 'content-type': types[extname(p)] ?? 'text/plain' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;
const ev = JSON.parse(await readFile(join(root, 'data/eval.json'), 'utf8'));
const ev2 = JSON.parse(await readFile(join(root, 'data/eval2.json'), 'utf8'));
const ev3 = JSON.parse(await readFile(join(root, 'data/eval3.json'), 'utf8'));
const browser = await chromium.launch();
try {
  for (const [name, w, h] of [['eval', 1280, 900], ['eval-mobile', 360, 800]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`http://127.0.0.1:${port}/eval.html`);
    await page.waitForSelector('#targets table');
    const text = await page.locator('#measured').innerText();
    assert.match(text, new RegExp(`${ev.items} items`));
    assert.equal(await page.locator('#measured tr').count(), 11);
    assert.match(await page.locator('#measured2').innerText(), new RegExp(`${ev2.items} items`));
    assert.equal(await page.locator('#measured2 tr').count(), 11);
    assert.match(await page.locator('#measured3').innerText(), new RegExp(`${ev3.items} items`));
    assert.equal(await page.locator('#measured3 tr').count(), 11);
    assert.match(await page.locator('#targets').innerText(), /NOT met/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.equal(overflow, 0, `${w}px 가로 스크롤`);
    const tw = await page.evaluate(() => { const t = document.querySelector('#targets table'); return [t.scrollWidth, t.clientWidth]; });
    assert.ok(tw[0] <= tw[1], `${w}px Targets 표가 넘침 ${tw}`);
    assert.match(await page.locator('#targets').innerText(), /v3[\s\S]*0 — met/);
    await page.screenshot({ path: fileURLToPath(new URL(`../captures/${name}.png`, import.meta.url)), fullPage: true });
    await page.close();
  }
  console.log('EVAL PAGE OK');
} finally { await browser.close(); server.close(); }
