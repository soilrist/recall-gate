// 브라우저 확인(Playwright) — `node tests/mask.browser.mjs`. ?mask=1 이면 이름이 화면·입력칸에서 사라지고 번호·숫자는 남는다.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
function serve(folder, port) {
  const root = fileURLToPath(new URL(`../${folder}/`, import.meta.url));
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const path = req.url.split('?')[0];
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
const NAMES = /peloton|bike\+|pl02/i;
const STORES = /dick|ebay|amazon|onepeloton/i; // "Sold at" 원문의 낱말
const NOCHAT = /The chat assistant could not start/;
const everything = (page) => page.evaluate(() => document.body.innerText + '\n' + [...document.querySelectorAll('input')].map((i) => `${i.value}|${i.placeholder}`).join('\n'));

const browser = await chromium.launch();
try {
  async function lookup(query) {
    const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
    await page.route('https://www.saferproducts.gov/**', cpsc);
    await page.goto(`http://127.0.0.1:8081/${query}`);
    await page.fill('#brand', 'Peloton'); await page.fill('#product', 'Bike+'); await page.fill('#model', 'PL02');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.card');
    return page;
  }
  // 1) 조회 쪽: 가림
  const a = await lookup('?mask=1');
  const text = await everything(a);
  assert.doesNotMatch(text, NAMES, `이름이 보임:\n${text}`);
  assert.match(text, /26067/); assert.match(text, /About 833,000/);
  assert.match(text, /Names hidden for this recording/);
  assert.doesNotMatch(text, STORES, `가게 이름이 보임:\n${text}`);
  assert.doesNotMatch(text, NOCHAT, '대화 도우미가 안 켜짐');
  assert.equal(await a.locator('.card').getAttribute('data-verdict'), 'RECALL_FOUND');
  assert.equal(await a.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, '360px 가로 스크롤');
  await a.screenshot({ path: shot('mask-lookup'), fullPage: true });
  // 다시 눌러도 진짜 값으로 조회된다
  await a.keyboard.press('Enter');
  await a.waitForTimeout(500);
  assert.equal(await a.locator('.card').getAttribute('data-verdict'), 'RECALL_FOUND', '두 번째 조회');
  console.log('MASK LOOKUP OK');
  // 1-2) 보류 카드: 모델 비우고 Bike+ — 결과 안 "Model <이름>" 은 가리고 보통말 bike 는 안 가린다
  const all = JSON.stringify((await Promise.all(['26067', '23201', '21702'].map((n) => readFile(new URL(`./fixtures/cpsc-${n}.json`, import.meta.url), 'utf8')))).flatMap((t) => JSON.parse(t)));
  const h = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await h.route('https://www.saferproducts.gov/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: all }));
  await h.goto('http://127.0.0.1:8081/?mask=1');
  await h.fill('#brand', 'Peloton'); await h.fill('#product', 'Bike+'); await h.fill('#model', '');
  await h.keyboard.press('Enter'); await h.waitForSelector('.card');
  assert.equal(await h.locator('.card').getAttribute('data-verdict'), 'HOLD');
  const ht = await everything(h);
  assert.doesNotMatch(ht, /pl0\d/i, `보류 카드에 모델명:\n${ht}`);
  assert.doesNotMatch(ht, /peloton/i);
  assert.match(ht, /Model ▮▮▮▮/, 'Model 뒤 이름이 가려져야 함');
  assert.match(ht, /Exercise Bikes/, '보통말 Bikes 는 보여야 함');
  console.log('MASK HOLD OK');
  // 2) ?mask 없는 쪽은 그대로
  const b = await lookup('');
  const plain = await everything(b);
  assert.match(plain, /peloton/i); assert.doesNotMatch(plain, /Names hidden/);
  console.log('UNMASKED OK');
  // 3) 가게
  const s = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await s.route('https://www.saferproducts.gov/**', cpsc);
  await s.goto('http://127.0.0.1:8082/?mask=1');
  await s.click('button[data-id="bike-plus"]'); await s.click('#checkout'); await s.waitForSelector('#consent');
  assert.doesNotMatch(await everything(s), NAMES, '동의 카드에 이름');
  await s.click('#allow'); await s.waitForSelector('#verdict');
  const st = await everything(s);
  assert.doesNotMatch(st, NAMES, `가게에 이름:\n${st}`);
  assert.doesNotMatch(st, STORES, `가게에 가게 이름:\n${st}`);
  assert.doesNotMatch(st, NOCHAT, '가게 쪽 대화 도우미가 안 켜짐');
  assert.match(st, /26067/); assert.match(st, /About 833,000/);
  assert.equal(await s.locator('#verdict').getAttribute('data-verdict'), 'RECALL_FOUND');
  await s.screenshot({ path: shot('mask-shop'), fullPage: true });
  console.log('MASK SHOP OK');
  // 4) 측정 쪽(eval.html): 사례 표의 이름 가림, 숫자는 남음
  const e = await browser.newPage({ viewport: { width: 360, height: 900 } });
  await e.goto('http://127.0.0.1:8081/eval.html?mask=1');
  await e.waitForSelector('#targets table');
  const et = await everything(e);
  assert.doesNotMatch(et, NAMES, `eval 에 이름:\n${et}`);
  assert.doesNotMatch(et, STORES, `eval 에 가게 이름:\n${et}`);
  assert.doesNotMatch(et, NOCHAT);
  assert.match(et, /26067/); assert.match(et, /About 833,000/); assert.match(et, /Names hidden/);
  await e.goto('http://127.0.0.1:8081/eval.html');
  await e.waitForSelector('#targets table');
  assert.match(await everything(e), /peloton/i);
  console.log('MASK EVAL OK');
  console.log('MASK OK');
} finally {
  await browser.close();
  servers.forEach((x) => x.close());
}
