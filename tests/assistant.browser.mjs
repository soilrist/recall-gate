// 브라우저 확인 — `node tests/assistant.browser.mjs`. 키 없는 첫 화면, 런타임이 막혀도 조회 칸 동작.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    const p = req.url.split('?')[0] === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
    const body = await readFile(join(root, p));
    res.writeHead(200, { 'content-type': types[extname(p)] ?? 'text/plain' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;
const fixture = await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8');
const cpsc = (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: fixture });

const browser = await chromium.launch();
try {
  // 1) 키 없음: 안내 문구 + 조회 칸 안내
  const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await page.route('https://www.saferproducts.gov/**', cpsc);
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForSelector('#assistant-note:not([hidden])');
  const note = await page.locator('#assistant-note').innerText();
  assert.match(note, /Assistant needs your LLM API key/);
  assert.match(note, /lookup above works without one/);
  assert.ok(await page.locator('#assistant .ns-chat, #assistant [data-nsdeploy-ui], #assistant').first().isVisible());
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, '360px 가로 스크롤');
  await page.screenshot({ path: fileURLToPath(new URL('../captures/assistant-nokey.png', import.meta.url)), fullPage: true });
  console.log('NOKEY OK');

  // 2) 런타임을 막아도 조회는 된다
  const p2 = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await p2.route('https://www.saferproducts.gov/**', cpsc);
  await p2.route('**/runtime/index.js', (r) => r.abort());
  await p2.goto(`http://127.0.0.1:${port}/`);
  await p2.waitForSelector('#assistant-note:not([hidden])');
  assert.match(await p2.locator('#assistant-note').innerText(), /could not start/);
  await p2.fill('#brand', 'Peloton'); await p2.fill('#product', 'Bike+'); await p2.fill('#model', 'PL02');
  await p2.keyboard.press('Enter');
  await p2.waitForSelector('.card');
  assert.equal(await p2.locator('.card').getAttribute('data-verdict'), 'RECALL_FOUND');
  console.log('RUNTIME-BLOCKED OK');
  console.log('ASSISTANT OK');
} finally {
  await browser.close();
  server.close();
}
