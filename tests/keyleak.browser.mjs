// 키 새는지 검사(브라우저) — `node tests/keyleak.browser.mjs` (끝 줄 `KEYLEAK OK`).
// 진짜 설정 칸에 가짜 키 sk-TEST-… 를 넣고 한 바퀴 돌린 뒤, 라우터 출처 밖 모든 요청·트레이스·저장소를 훑는다.
// 사이트는 loopback 이 아닌 이름(site.test)으로 띄운다 — loopback 에서는 런타임이 키를 쿠키로도 따라 보내기 때문(실제 공개 주소는 아님).
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { browserMockCompletion } from '../site/runtime/llm.js';

const KEY = 'sk-TEST-0123456789abcdef';
const root = fileURLToPath(new URL('../site/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const fixture = await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8');
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

const site = createServer(async (req, res) => {
  const p = req.url.split('?')[0] === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  try { res.writeHead(200, { 'content-type': types[extname(p)] ?? 'text/plain', ...cors }); res.end(await readFile(join(root, p))); }
  catch { res.writeHead(404, cors); res.end(); }
}).listen(0);
let routerHits = 0;
const router = createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  let data = ''; req.on('data', (c) => { data += c; });
  req.on('end', () => {
    if (!req.url.endsWith('/chat/completions')) { res.writeHead(200, { 'content-type': 'application/json', ...cors }); return res.end('{"data":[]}'); }
    routerHits++;
    const b = JSON.parse(data || '{}');
    const r = browserMockCompletion(b.messages, b.tools);
    const fill = { website_check_recall: { brand: 'Peloton', product: 'Bike+', model: 'PL02' }, website_get_recall: { recall_number: '26067' } };
    for (const t of r.toolCalls) if (fill[t.function.name]) t.function.arguments = JSON.stringify(fill[t.function.name]);
    const chunk = (delta, fr = null) => `data: ${JSON.stringify({ model: 'test-router', choices: [{ delta, finish_reason: fr }] })}\n\n`;
    res.writeHead(200, { 'content-type': 'text/event-stream', ...cors });
    if (r.content) res.write(chunk({ content: r.content }));
    r.toolCalls.forEach((t, index) => res.write(chunk({ tool_calls: [{ index, ...t }] })));
    res.end(chunk({}, r.finishReason) + 'data: [DONE]\n\n');
  });
}).listen(0);
const sitePort = site.address().port, routerPort = router.address().port;
const SITE = `http://site.test:${sitePort}`, ROUTER = `http://router.test:${routerPort}`;

const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP *.test 127.0.0.1'] });
try {
  const ctx = await browser.newContext({ acceptDownloads: true });
  const page = await ctx.newPage();
  const reqs = [];
  page.on('request', (r) => reqs.push({ url: r.url(), body: r.postData() || '', headers: r.headers() }));
  await page.route('https://www.saferproducts.gov/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: fixture }));
  page.on('console', (m) => { if (process.env.DEBUG_KL) console.log('PAGE', m.type(), m.text()); });
  page.on('pageerror', (e) => { if (process.env.DEBUG_KL) console.log('PAGEERR', e.message); });
  await page.goto(`${SITE}/`);
  await page.waitForSelector('#ns-key');
  await page.fill('#ns-profile-name', 'leak-test');
  await page.fill('#ns-key', KEY);
  await page.fill('#ns-model', 'test-model');
  await page.fill('#ns-router', `${ROUTER}/v1`);
  await Promise.all([page.waitForNavigation(), page.click('#ns-apply')]);
  await page.waitForSelector('#ns-input');
  assert.ok(!page.url().includes('sk-TEST'), '주소줄에 키');
  await page.fill('#ns-input', 'Is the Peloton Bike+ model PL02 in my cart recalled?');
  await page.click('#ns-send');
  await page.waitForFunction(() => document.querySelectorAll('#ns-msgs .ns-msg.bot').length >= 2, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  assert.ok(routerHits > 0, '라우터 호출이 없어 검사가 비었다');

  // 1) 라우터 출처 밖 요청에서 가짜 키 0건 (주소·본문·모든 헤더·쿠키)
  const outside = reqs.filter((r) => !r.url.startsWith(ROUTER));
  assert.ok(outside.length > 0);
  const leaked = outside.filter((r) => JSON.stringify(r).includes(KEY));
  assert.equal(leaked.length, 0, `라우터 밖 요청에 키: ${leaked.map((r) => r.url)}`);
  const viaRouter = reqs.filter((r) => r.url.startsWith(ROUTER) && r.headers.authorization === `Bearer ${KEY}`);
  assert.ok(viaRouter.length > 0, '키가 라우터로도 안 갔다 — 검사가 비었다');
  // 라우터 요청도 키는 Authorization 헤더에만 (주소·본문 금지)
  const inBody = reqs.filter((r) => r.url.startsWith(ROUTER) && (r.url.includes(KEY) || r.body.includes(KEY)));
  assert.equal(inBody.length, 0, '라우터 요청 주소·본문에 키');
  console.log(`REQUESTS OK — 전체 ${reqs.length}건, 라우터 밖 ${outside.length}건에 키 0건, 라우터 ${viaRouter.length}건은 Authorization 으로만`);

  // 2) 트레이스(Export JSON)·화면 글에 키 0건
  await page.click('#ns-devtoggle');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ns-export')]);
  const trace = await readFile(await dl.path(), 'utf8');
  assert.ok(trace.length > 200 && trace.includes('model_call'), '트레이스가 비었다');
  assert.ok(!trace.includes(KEY), '트레이스에 키');
  const text = await page.evaluate(() => document.body.innerText + document.body.innerHTML.replace(/value="[^"]*"/g, ''));
  assert.ok(!text.includes(KEY), '화면에 키');
  console.log(`TRACE OK — 트레이스 ${trace.length}자·화면 글에 키 0건`);

  // 3) 저장 위치: 키가 있는 곳은 localStorage·sessionStorage 둘뿐, 쿠키엔 없음
  const dump = await page.evaluate(() => ({ local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }) }));
  const cookies = JSON.stringify(await ctx.cookies());
  assert.ok(dump.local.includes(KEY), '저장 확인용: localStorage 에 키가 있어야 한다');
  assert.ok(!cookies.includes(KEY) && !(await page.evaluate(() => document.cookie)).includes(KEY), '쿠키에 키');
  console.log('STORAGE OK — 키는 localStorage·sessionStorage 에만, 쿠키 0건');

  // 4) Delete setup(키 지우기) + 이 탭 설정 해제 뒤 어디에도 0건
  await page.locator('details.ns-settings > summary').click();
  await page.click('#ns-delete-profile');
  await page.evaluate(() => sessionStorage.clear());
  const after = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  assert.ok(!after.includes(KEY), `지운 뒤 저장소에 키: ${after.slice(0, 120)}`);
  assert.ok(!(await page.evaluate(() => document.cookie)).includes(KEY));
  console.log('REMOVE OK — Delete setup 뒤 localStorage 에 키 0건');
  console.log('KEYLEAK OK');
} finally {
  await browser.close(); site.close(); router.close();
}
