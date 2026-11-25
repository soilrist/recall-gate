// 제출용 스크린샷 4장 (가로 1280): node scripts/shots.mjs  → 제출본/screenshots/
// CPSC 는 tests/fixtures 의 고정 파일로 대신한다(실제 리콜 26067 사본). 8081·8082 를 쓰니 serve.sh 를 먼저 끌 것.
import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
function serve(folder, port) {
  const root = fileURLToPath(new URL(`../${folder}/`, import.meta.url));
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const p = req.url.split('?')[0];
      try {
        const body = await readFile(join(root, p === '/' ? '/index.html' : decodeURIComponent(p)));
        res.writeHead(200, { 'content-type': types[extname(p)] ?? 'text/html', 'access-control-allow-origin': '*' });
        res.end(body);
      } catch { res.writeHead(404); res.end(); }
    }).listen(port, '127.0.0.1', () => ok(s));
  });
}
const fx = (n) => readFile(new URL(`../tests/fixtures/cpsc-${n}.json`, import.meta.url), 'utf8');
const fixture = await fx('26067');
const all = JSON.stringify((await Promise.all(['26067', '23201', '21702'].map(fx))).flatMap((t) => JSON.parse(t)));
const reply = (body) => (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body });
const out = fileURLToPath(new URL('../제출본/screenshots/', import.meta.url));
await mkdir(out, { recursive: true });
const servers = [await serve('site', 8081), await serve('shop', 8082)];
const browser = await chromium.launch();
try {
  const open = async (url, body) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 853 } });
    await page.route('https://www.saferproducts.gov/**', reply(body));
    await page.goto(url);
    return page;
  };
  // 1) 판정 카드
  let p = await open('http://127.0.0.1:8081/?mask=1', fixture);
  await p.fill('#brand', 'Peloton'); await p.fill('#product', 'Bike+'); await p.fill('#model', 'PL02');
  await p.keyboard.press('Enter'); await p.waitForSelector('.card');
  await p.evaluate(() => { document.querySelector('.card').scrollIntoView({ block: 'start' }); window.scrollBy(0, -16); }); // 위가 잘린 Check 단추 없이 카드부터
  await p.screenshot({ path: out + '1-verdict-card.png' });
  // 2) 가게 결제 멈춤
  p = await open('http://127.0.0.1:8082/?mask=1', fixture);
  await p.click('button[data-id="bike-plus"]'); await p.click('#checkout'); await p.click('#allow');
  await p.waitForSelector('#verdict');
  await p.evaluate(() => { document.body.style.paddingBottom = '900px'; document.querySelectorAll('h2')[1].scrollIntoView({ block: 'start' }); window.scrollBy(0, -8); }); // 아래 자리를 늘려 Cart 제목부터(잘린 Add to cart 단추 없이)
  await p.screenshot({ path: out + '2-shop-checkout-stopped.png' });
  // 3) 보류 (모델명 없음)
  p = await open('http://127.0.0.1:8081/?mask=1', all);
  await p.fill('#brand', 'Peloton'); await p.fill('#product', 'Bike+'); await p.fill('#model', '');
  await p.keyboard.press('Enter'); await p.waitForSelector('.card');
  await p.evaluate(() => { document.querySelector('.card').scrollIntoView({ block: 'start' }); window.scrollBy(0, -16); });
  await p.screenshot({ path: out + '3-hold.png' });
  // 4) 측정표
  p = await open('http://127.0.0.1:8081/eval.html?mask=1', fixture);
  await p.waitForSelector('#targets table');
  await p.evaluate(() => { document.body.style.zoom = '0.78'; }); // 다른 그림과 같은 1280×853 에 두 표가 다 들어오게
  // v3 표(found 20 · NO_MATCH 20 · held 6)와 Targets 표를 한 장에: 그 구간만 잘라 찍는다
  const top = await p.evaluate(() => document.querySelector('#measured3').previousElementSibling.previousElementSibling.getBoundingClientRect().top + scrollY);
  await p.screenshot({ path: out + '4-measurements.png', fullPage: true, clip: { x: 0, y: top - 8, width: 1280, height: 853 } });
  console.log('SHOTS DONE');
} finally {
  await browser.close();
  servers.forEach((s) => s.close());
}
