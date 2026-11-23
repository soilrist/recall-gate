// 브라우저 확인 — `node tests/integrate.browser.mjs`. integrate.html 이 보여 주는 links.json 예시를 그대로 가게 사본에 넣고,
// 가게 흐름(동의 전 0건 → 허용 → RECALL_FOUND → 결제 잠금)이 돌아가는지 본다. 가게 원본은 건드리지 않는다.
import { chromium } from 'playwright';
import { readFile, cp, writeFile, mkdtemp } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const log = { site: [] };
const serve = (root, port, name) => new Promise((ok) => {
  const s = createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    if (name) log[name].push(path);
    try {
      const body = await readFile(join(root, path === '/' ? '/index.html' : decodeURIComponent(path)));
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'text/html', 'access-control-allow-origin': '*' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  }).listen(port, '127.0.0.1', () => ok(s));
});

const copy = await mkdtemp(join(tmpdir(), 'shopcopy-'));
await cp(here('../shop/'), copy, { recursive: true });
const servers = [await serve(here('../site/'), 8081, 'site'), await serve(copy, 8082)];
const fixture = await readFile(here('./fixtures/cpsc-26067.json'), 'utf8');
const browser = await chromium.launch();
try {
  const doc = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await doc.goto('http://127.0.0.1:8081/integrate.html');
  await doc.waitForSelector('#verdicts tr');
  const example = await doc.locator('#links-example').innerText();
  assert.equal(await doc.locator('#call-url').innerText(), 'http://127.0.0.1:8081/recall_gate');
  assert.match(await doc.locator('#verdicts').innerText(), /RECALL_FOUND[\s\S]*NO_MATCH[\s\S]*HOLD/);
  assert.equal(await doc.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, '360px 가로 스크롤');
  await doc.screenshot({ path: here('../captures/integrate-mobile.png'), fullPage: true });
  await doc.setViewportSize({ width: 1280, height: 900 });
  await doc.screenshot({ path: here('../captures/integrate.png'), fullPage: true });

  await writeFile(join(copy, 'links.json'), example); // 쪽의 예시를 글자 그대로
  const page = await browser.newPage();
  await page.route('https://www.saferproducts.gov/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: fixture }));
  log.site.length = 0;
  await page.goto('http://127.0.0.1:8082/');
  await page.click('button[data-id="bike-plus"]');
  await page.click('#checkout');
  await page.waitForSelector('#consent');
  assert.equal(log.site.length, 0, `동의 전 8081 요청: ${log.site}`);
  await page.click('#allow');
  await page.waitForSelector('#verdict');
  assert.ok(log.site.includes('/agent-manifest.json'));
  assert.equal(await page.locator('#verdict').getAttribute('data-verdict'), 'RECALL_FOUND');
  assert.equal(await page.locator('#pay').isDisabled(), true);
  console.log('INTEGRATE PAGE OK');
} finally { await browser.close(); servers.forEach((s) => s.close()); }
