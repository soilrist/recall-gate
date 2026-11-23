// 브라우저 확인(Playwright) — `node tests/card.browser.mjs`. CPSC 는 고정 파일로 대신한다.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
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
  // 보류 3종 (DESIGN §4.2): 각각 다른 입력·출처 상태로 화면을 찍는다
  const all = JSON.stringify(['26067', '23201', '21702'].flatMap((n) => JSON.parse(readFileSync(new URL(`./fixtures/cpsc-${n}.json`, import.meta.url), 'utf8'))));
  const holds = [
    ['ambiguous', 'AMBIGUOUS_MODEL', { brand: 'Peloton', product: 'bike', model: '' }, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: all }), /model number/],
    ['conflict', 'CONFLICT', { brand: 'Peloton', product: 'bike', model: 'Peloton' }, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: all }), /official notices/],
    ['nodata', 'NO_DATA', { brand: 'Peloton', product: 'Bike+', model: 'PL02' }, (r) => r.abort(), /try again|search the CPSC/],
  ];
  for (const [name, code, input, handler, next] of holds) {
    const hp = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await hp.route('https://www.saferproducts.gov/**', handler);
    await hp.goto(`http://127.0.0.1:${port}/`);
    await hp.fill('#brand', input.brand); await hp.fill('#product', input.product); await hp.fill('#model', input.model);
    await hp.keyboard.press('Enter');
    await hp.waitForSelector('.card');
    const c = hp.locator('.card');
    assert.equal(await c.getAttribute('data-verdict'), 'HOLD', name);
    const text = await c.textContent();
    assert.match(text, /On hold/, name);
    assert.match(text, next, name);
    assert.ok((await c.locator('.reason').textContent()).length > 20, `${name} 이유 문장`);
    assert.equal(await hp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${name} 가로 스크롤`);
    await hp.screenshot({ path: fileURLToPath(new URL(`../captures/hold-${name}.png`, import.meta.url)), fullPage: true });
    console.log(`HOLD OK ${name} code=${code}`);
    await hp.close();
  }
  console.log(`BROWSER OK recall=26067 href=${href} overflow=${overflow}`);
} finally {
  await browser.close();
  server.close();
}
