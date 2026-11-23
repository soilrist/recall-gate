// 브라우저 확인(Playwright) — `node tests/card.browser.mjs`. CPSC 는 고정 파일로 대신한다.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  try {
    const p = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
    const body = await readFile(join(root, p));
    res.writeHead(200, { 'content-type': types[extname(p)] ?? 'text/plain' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;
const fixture = await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.route('https://www.saferproducts.gov/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: fixture }));
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.fill('#brand', 'Peloton');
  await page.fill('#product', 'Bike+');
  await page.fill('#model', 'PL02');
  await page.keyboard.press('Enter'); // 키보드만으로 조회
  await page.waitForSelector('.card');
  const card = page.locator('.card');
  assert.equal(await card.getAttribute('data-verdict'), 'RECALL_FOUND');
  assert.match(await card.innerText(), /26067/);
  const href = await page.locator('a.source-link').getAttribute('href');
  assert.match(href, /^https:\/\/www\.cpsc\.gov\/Recalls\//);
  assert.match(await card.innerText(), /This is a lookup, not a safety certification\. Confirm on the official notice\./);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(overflow, 0, '360px 가로 스크롤');
  await page.screenshot({ path: fileURLToPath(new URL('../captures/card-recall.png', import.meta.url)), fullPage: true });
  console.log(`BROWSER OK recall=26067 href=${href} overflow=${overflow}`);
} finally {
  await browser.close();
  server.close();
}
