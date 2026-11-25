// 브라우저 확인(Playwright) — `node tests/shop.browser.mjs`. 두 출처(site 8081 / shop 8082)를 실제로 띄우고 CPSC 는 고정 파일로 대신한다.
// 확인: 동의 전 8081 요청 0건 → 허용 뒤 매니페스트 요청 → RECALL_FOUND → 결제 잠금 → Proceed anyway 로 풀림.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const log = { site: [], shop: [] };
function serve(folder, port) {
  const root = fileURLToPath(new URL(`../${folder}/`, import.meta.url));
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const path = req.url.split('?')[0];
      // 다른 프로그램이 같은 포트로 보내는 요청이 섞여 시험이 흔들려서, 가게(8082) 쪽 페이지가 보낸 것만 센다.
      const from = `${req.headers.origin ?? ''}${req.headers.referer ?? ''}`;
      if (folder !== 'site' || from.includes(':8082')) log[folder].push(path);
      try {
        const body = await readFile(join(root, path === '/' ? '/index.html' : decodeURIComponent(path)));
        res.writeHead(200, { 'content-type': types[extname(path)] ?? 'text/html', 'access-control-allow-origin': '*' });
        res.end(body);
      } catch { res.writeHead(404); res.end(); }
    }).listen(port, '127.0.0.1', () => ok(s));
  });
}
const servers = [await serve('site', 8081), await serve('shop', 8082)];
const fixture = await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8');
const cpsc = (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: fixture });
const shot = (name) => fileURLToPath(new URL(`../captures/${name}.png`, import.meta.url));

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await page.route('https://www.saferproducts.gov/**', cpsc);
  log.site.length = 0;
  await page.goto('http://127.0.0.1:8082/');
  return page;
}

const browser = await chromium.launch();
try {
  // 1) 리콜 상품: 동의 전 0건, 허용 뒤 매니페스트, RECALL_FOUND, 결제 잠금
  const page = await open(browser);
  await page.click('button[data-id="bike-plus"]');
  await page.click('#checkout');
  await page.waitForSelector('#consent');
  assert.equal(log.site.length, 0, `동의 전 8081 요청: ${log.site}`);
  await page.screenshot({ path: shot('shop-consent'), fullPage: true });
  await page.click('#allow');
  await page.waitForSelector('#verdict');
  assert.ok(log.site.includes('/agent-manifest.json'), `매니페스트 요청 없음: ${log.site}`);
  assert.equal(await page.locator('#verdict').getAttribute('data-verdict'), 'RECALL_FOUND');
  assert.match(await page.locator('#verdict').innerText(), /26067/);
  assert.equal(await page.locator('#pay').isDisabled(), true, '리콜인데 결제가 열림');
  const labels = await page.locator('#verdict dl.evidence dt').allInnerTexts();
  assert.deepEqual(labels, ['Recall number', 'Date', 'Units', 'Hazard', 'Remedy'], `근거 칸: ${labels}`);
  const values = await page.locator('#verdict dl.evidence dd').allInnerTexts();
  assert.ok(values.every((v) => v.trim() && v.trim() !== '—'), `빈 근거 칸: ${values}`);
  assert.match(values[0], /26067/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, '360px 가로 스크롤');
  await page.screenshot({ path: shot('shop-gate'), fullPage: true });
  await page.click('#proceed');
  assert.equal(await page.locator('#pay').isDisabled(), false, 'Proceed anyway 뒤에도 잠김');
  console.log('RECALL OK');

  // 2) 취소: 장바구니 비움
  const p2 = await open(browser);
  await p2.click('button[data-id="bike-plus"]'); await p2.click('#checkout'); await p2.click('#allow'); await p2.waitForSelector('#verdict');
  await p2.click('#cancel');
  assert.match(await p2.locator('#cart').innerText(), /empty/);
  assert.equal(await p2.locator('#checkout').isDisabled(), true);
  console.log('CANCEL OK');

  // 3) 다른 모델: NO_MATCH 면 결제가 바로 열림
  const p3 = await open(browser);
  await p3.click('button[data-id="row"]'); await p3.click('#checkout'); await p3.click('#allow'); await p3.waitForSelector('#verdict');
  assert.equal(await p3.locator('#verdict').getAttribute('data-verdict'), 'NO_MATCH');
  assert.equal(await p3.locator('#pay').isDisabled(), false);
  console.log('NOMATCH OK');

  // 4) 모델명 없음: HOLD, 잠금
  const p4 = await open(browser);
  await p4.click('button[data-id="bike-nomodel"]'); await p4.click('#checkout'); await p4.click('#allow'); await p4.waitForSelector('#verdict');
  assert.equal(await p4.locator('#verdict').getAttribute('data-verdict'), 'HOLD');
  assert.equal(await p4.locator('#pay').isDisabled(), true);
  console.log('HOLD OK');

  // 5) 거절: 8081 요청 0건 유지
  const p5 = await open(browser);
  await p5.click('button[data-id="bike-plus"]'); await p5.click('#checkout'); await p5.click('#decline');
  await p5.waitForSelector('#pay:not([disabled])');
  assert.equal(log.site.length, 0, `거절했는데 8081 요청: ${log.site}`);
  console.log('DECLINE OK');
  console.log('SHOP OK');
} finally {
  await browser.close();
  servers.forEach((s) => s.close());
}
