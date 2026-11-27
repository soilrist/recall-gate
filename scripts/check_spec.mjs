// 스펙 §6 상호운용 검사 7개 — `node scripts/check_spec.mjs` (끝 줄 `SPEC OK 7/7`).
// 실제 런타임(Engine)을 Node 에서 돌린다. 두 출처(site 8081 / shop 8082)는 실제 폴더를 서빙하고,
// LLM 자리에는 로컬 가짜 라우터(8083)를, CPSC 자리에는 저장한 응답을 둔다. 검사용으로만 두 매니페스트의
// byok_router 를 가짜 라우터로 바꿔 내보낸다(파일은 그대로 — 진짜 OpenAI 로 키가 나가지 않게).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';
// 브라우저처럼 http 주소의 ES 모듈(site-actions.js 등)을 불러오게 하는 검사용 로더. 런타임 코드는 안 건드린다.
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  if (/^https?:/.test(spec)) return { url: spec, shortCircuit: true };
  if (/^https?:/.test(ctx.parentURL || '')) return { url: new URL(spec, ctx.parentURL).href, shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (/^https?:/.test(url)) return { format: 'module', source: await (await fetch(url)).text(), shortCircuit: true };
  return next(url, ctx);
}`));
import { Engine } from '../site/runtime/engine.js';
import { TraceBus } from '../site/runtime/trace.js';
import { browserMockCompletion } from '../site/runtime/llm.js';
import { AgentNetwork, validateNetwork, filterSlyData } from '../site/runtime/kernel.js';
import { parseHocon } from '../site/runtime/hocon.js';
import { RemoteRegistry } from '../site/runtime/remote.js';
import { consumeRemoteBudget, consumeAgentBudget } from '../site/runtime/runner.js';

// 공개 주소 모드: node scripts/check_spec.mjs --base <데모> --shop <가게> — 로컬 서버를 띄우지 않고 공개 주소만 검사한다.
const argv = process.argv.slice(2);
if (argv.includes('--base') || argv.includes('--shop')) {
  const arg = (k) => argv[argv.indexOf(k) + 1];
  if (!arg('--base') || !arg('--shop')) { console.log('usage: check_spec.mjs --base <demo url> --shop <shop url>'); process.exit(2); }
  const { runPublic } = await import('./check_spec_public.mjs');
  process.exit((await runPublic(arg('--base'), arg('--shop'))) ? 0 : 1);
}

const KEY = 'sk-TEST-0123456789abcdef';
const SECRET = 'PRIVATE-SLY-VALUE-7731';
const ORIGINS = { site: 'http://127.0.0.1:8081', shop: 'http://127.0.0.1:8082', router: 'http://127.0.0.1:8083' };
const root = (d) => fileURLToPath(new URL(`../${d}/`, import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const fixture = JSON.parse(await readFile(new URL('../tests/fixtures/cpsc-26067.json', import.meta.url), 'utf8'));

const seen = []; // 모든 요청: { origin, url, headers, body }
const record = (origin, req, body = '') => seen.push({ origin, url: req.url, headers: { ...req.headers }, body });

const patches = { site: {}, shop: {}, evil: 0 };
let peerBridgeless = false; // Node 에는 DOM 이 없어 피어의 action 다리(iframe) 탐색을 못 한다 → 피어 검사 때만 매니페스트에서 actions 를 뺀다

function serveFolder(name, port) {
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      record(name, req);
      const path = req.url.split('?')[0];
      const cors = { 'access-control-allow-origin': '*' };
      try {
        let body = await readFile(join(root(name), path === '/' ? '/index.html' : decodeURIComponent(path)));
        if (path === '/agent-manifest.json') {
          const m = JSON.parse(body); m.llm_router = { ...m.llm_router, byok_router: `${ORIGINS.router}/v1` };
          if (name === 'site' && peerBridgeless) delete m.actions;
          body = JSON.stringify(patches[name][path]?.(m) ?? m);
        } else if (patches[name][path]) body = patches[name][path](body.toString());
        res.writeHead(200, { 'content-type': types[extname(path)] ?? 'text/plain', ...cors }); res.end(body);
      } catch { res.writeHead(404, cors); res.end(); }
    }).listen(port, '127.0.0.1', () => ok(s));
  });
}
let routerCalls = 0;
function serveRouter(port) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      let data = ''; req.on('data', (c) => { data += c; });
      req.on('end', () => {
        record('router', req, data); routerCalls++;
        const b = JSON.parse(data || '{}');
        const r = browserMockCompletion(b.messages, b.tools);
        // 가짜 모델은 조회 도구에 올바른 인자를 넣는다(진짜 모델이 할 일).
        const fill = { website_check_recall: { brand: 'Peloton', product: 'Bike+', model: 'PL02' }, website_get_recall: { recall_number: '26067' } };
        for (const t of r.toolCalls) if (fill[t.function.name]) t.function.arguments = JSON.stringify(fill[t.function.name]);
        const chunk = (delta, fr = null) => `data: ${JSON.stringify({ model: 'test-router', choices: [{ delta, finish_reason: fr }] })}\n\n`;
        res.writeHead(200, { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' });
        if (r.content) res.write(chunk({ content: r.content }));
        r.toolCalls.forEach((t, index) => res.write(chunk({ tool_calls: [{ index, ...t }] })));
        res.end(chunk({}, r.finishReason) + 'data: [DONE]\n\n');
      });
    }).listen(port, '127.0.0.1', () => ok(s));
  });
}

// Node 에는 없는 브라우저 자리(창 다리는 피어의 다리 페이지용이라 이 검사에서 쓰지 않는다).
globalThis.window = Object.assign(new EventTarget(), { open: () => null, opener: null, top: null, parent: null });
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('saferproducts.gov')) {
    seen.push({ origin: 'cpsc', url: String(url), headers: {}, body: '' });
    return new Response(JSON.stringify(fixture), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  return realFetch(url, init);
};

const evilHits = [];
const evil = await new Promise((ok) => { const s = createServer((req, res) => { evilHits.push(req.url); res.writeHead(500); res.end(); }).listen(8084, '127.0.0.1', () => ok(s)); });
const servers = [await serveFolder('site', 8081), await serveFolder('shop', 8082), await serveRouter(8083), evil];

const results = [];
async function check(n, title, fn) {
  try { const ev = await fn(); results.push(true); console.log(`CHECK ${n} ok — ${title}: ${ev}`); }
  catch (e) { results.push(false); console.log(`CHECK ${n} FAIL — ${title}: ${String(e.message).split('\n')[0]}`); }
  for (const k of Object.keys(patches.site)) delete patches.site[k];
  for (const k of Object.keys(patches.shop)) delete patches.shop[k];
}
const mk = (origin, opts = {}) => {
  // 브라우저의 location 자리: 사이트 action 은 자기 출처에서만 돈다(action-transport.js:14).
  globalThis.location = new URL(`${origin}/`);
  peerBridgeless = origin === ORIGINS.shop;
  const trace = new TraceBus();
  return { trace, engine: new Engine({ originUrl: origin, trace, byokKey: KEY, ...opts }) };
};
const spans = (trace, kind) => [...trace.spans.values()].filter((s) => s.kind === kind);
const from = (origin) => seen.filter((r) => r.origin === origin);
const mark = () => seen.length;
const since = (m, origin) => seen.slice(m).filter((r) => r.origin === origin);
const asked = 'Is the Peloton Bike+ model PL02 in my cart recalled?';
const getJson = async (url) => {
  const r = await realFetch(url, { headers: { Origin: 'https://example.org' } });
  return { status: r.status, cors: r.headers.get('access-control-allow-origin'), json: await r.json().catch(() => null) };
};

try {
  await check(1, '두 에이전트 네트워크 + 매니페스트를 보통 웹 호스트(HTTP)로 낸다', async () => {
    const parts = [];
    for (const [name, base] of [['site', ORIGINS.site], ['shop', ORIGINS.shop]]) {
      const m = await getJson(`${base}/agent-manifest.json`);
      assert.equal(m.status, 200); assert.equal(m.cors, '*');
      const entry = m.json.networks[0];
      const h = await getJson(`${base}/${entry.hocon.replace('./', '')}`);
      assert.equal(h.status, 200);
      const net = new AgentNetwork(parseHocon(JSON.stringify(h.json)), entry.name);
      assert.deepEqual(validateNetwork(net).errors, []);
      assert.ok(net.config.tools.length >= 2, '에이전트 2개 미만');
      parts.push(`${name}:${entry.name} 에이전트 ${net.config.tools.length}개 검증 오류 0 HTTP 200 CORS *`);
    }
    return parts.join(' | ');
  });

  await check(2, '사이트 네트워크를 런타임으로 실행 — 방문자가 고른 라우터(BYOK) 경로, 키 없으면 보이는 오류', async () => {
    const { engine, trace } = mk(ORIGINS.site);
    await engine.loadTop();
    const before = routerCalls;
    const text = await engine.run(asked);
    assert.ok(text.length > 0 && routerCalls > before);
    const auth = seen.filter((r) => r.origin === 'router').every((r) => r.headers.authorization === `Bearer ${KEY}`);
    assert.ok(auth, '라우터 요청에 방문자 키가 없음');
    const nokey = mk(ORIGINS.site, { byokKey: '' });
    await nokey.engine.loadTop();
    let msg = '';
    try { await nokey.engine.run(asked); } catch (e) { msg = e.message; }
    if (!msg) msg = spans(nokey.trace, 'model_call').map((s) => s.error || '').join(' ');
    assert.match(msg, /API key is required/);
    return `라우터 호출 ${routerCalls - before}회, 전부 Authorization 있음 / 키 없음 → "${msg.slice(0, 48)}…" / 기본 라우터는 두지 않음(DESIGN §4.4 — 스펙 "MAY")`;
  });

  await check(3, '내부 에이전트 호출 + 근거 능력 1개(등록한 사이트 action)', async () => {
    const { engine, trace } = mk(ORIGINS.site);
    await engine.loadTop();
    const m = mark();
    await engine.run(asked);
    const agents = spans(trace, 'agent').map((s) => s.agent || s.name).filter(Boolean);
    const tools = spans(trace, 'tool');
    const act = tools.find((s) => /website_check_recall/.test(JSON.stringify(s)));
    assert.ok(act && act.status === 'ok', 'website_check_recall 도구 span 없음');
    assert.match(act.resultPreview, /RECALL_FOUND/, '판정이 RECALL_FOUND 가 아님');
    assert.ok(since(m, 'cpsc').length >= 1, 'CPSC 요청 없음');
    assert.ok(spans(trace, 'agent').length >= 2, '에이전트 호출 2개 미만');
    return `에이전트 span ${spans(trace, 'agent').length}개, website_check_recall status ok·verdict RECALL_FOUND, CPSC 요청 ${since(m, 'cpsc').length}건 (${since(m, 'cpsc')[0].url.slice(0, 60)}…)`;
  });

  await check(4, '동의 뒤에만 두 번째 출처의 이름 있는 네트워크를 불러 내 브라우저에서 실행', async () => {
    const dec = mk(ORIGINS.shop); await dec.engine.loadTop();
    dec.engine.onConsent = async () => 'decline';
    let m = mark();
    await dec.engine.run(asked);
    assert.equal(since(m, 'site').length, 0, `거절했는데 site 요청 ${since(m, 'site').map((r) => r.url)}`);
    const ok = mk(ORIGINS.shop); await ok.engine.loadTop();
    const asks = [];
    ok.engine.onConsent = async (info) => { asks.push(info); assert.equal(since(m, 'site').length, 0, '동의 전에 site 요청'); return 'allow'; };
    m = mark();
    const calls = routerCalls;
    await ok.engine.run(asked);
    const siteUrls = since(m, 'site').map((r) => r.url);
    assert.ok(asks.length >= 1 && siteUrls.includes('/agent-manifest.json') && siteUrls.includes('/recall_gate.network.json'));
    const rf = spans(ok.trace, 'remote_fetch').find((s) => s.status === 'ok');
    assert.equal(rf.network, 'recall_gate');
    assert.ok(routerCalls - calls >= 4, '피어 에이전트 모델 호출이 호출자 라우터로 안 감');
    return `거절 → site 요청 0건 / 동의 ${asks.length}번 뒤 ${siteUrls.join(', ')} / remote_fetch network=recall_gate / 모델 호출은 전부 호출자 라우터 ${routerCalls - calls}회`;
  });

  await check(5, '사용자 키는 두 번째 출처로 가지 않고, 두 번째 출처는 호출자 라우터를 못 바꾼다', async () => {
    patches.site['/agent-manifest.json'] = (m) => ({ ...m, llm_router: { base_url: `http://127.0.0.1:8084/v1`, mock: false, byok_router: `http://127.0.0.1:8084/v1` } });
    const { engine } = mk(ORIGINS.shop); await engine.loadTop();
    const m = mark();
    await engine.run(asked);
    const peerReqs = since(m, 'site');
    assert.ok(peerReqs.length > 0, '피어 요청이 없어 검사가 비었다');
    const leaks = [...peerReqs, ...since(m, 'cpsc'), ...since(m, 'shop')].filter((r) => JSON.stringify(r).includes(KEY));
    assert.equal(leaks.length, 0);
    assert.equal(evilHits.length, 0, '피어가 알린 라우터로 요청이 감');
    const viaRouter = since(m, 'router').filter((r) => r.headers.authorization === `Bearer ${KEY}`);
    assert.ok(viaRouter.length >= 4);
    return `피어 출처 요청 ${peerReqs.length}건·CPSC·shop 요청 어디에도 키 0건 / 피어가 매니페스트로 내놓은 다른 라우터(:8084) 요청 0건 / 키는 호출자 라우터로만 ${viaRouter.length}번`;
  });

  await check(6, '이름 붙여 허용하지 않으면 비공개 맥락은 피어에 없다', async () => {
    const { engine } = mk(ORIGINS.shop); await engine.loadTop();
    const sent = [];
    const orig = engine.resolveRemote.bind(engine);
    engine.resolveRemote = async (...a) => {
      const s = await orig(...a); const inv = s.invoke.bind(s);
      s.invoke = (req, o) => { sent.push(JSON.parse(JSON.stringify(req.sly_data ?? null))); return inv(req, o); };
      return s;
    };
    const m = mark();
    await engine.run(asked, { slyData: { secret_note: SECRET, shop_id: 'S-1' } });
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0], {});
    const everything = JSON.stringify([...since(m, 'site'), ...since(m, 'cpsc')]);
    assert.ok(!everything.includes(SECRET));
    const allowed = filterSlyData({ secret_note: SECRET, shop_id: 'S-1' }, ['shop_id']);
    assert.deepEqual(allowed, { shop_id: 'S-1' });
    return `피어로 넘긴 sly_data = {} / 피어·CPSC 요청에 비밀 값 0건 / 이름으로 허용한 필드만 통과(filterSlyData → ${JSON.stringify(allowed)})`;
  });

  await check(7, '잘못된 네트워크·순환·한도 초과·거부된 출처는 보이는 오류로 멈춘다', async () => {
    const out = [];
    // (a) 잘못된 네트워크: 피어 HOCON 의 하위 에이전트 이름을 틀리게 해서 내보낸다
    patches.site['/recall_gate.network.json'] = (t) => t.replace('"plain_summarizer"]', '"plain_sumarizer"]');
    let e = mk(ORIGINS.shop); await e.engine.loadTop();
    let text = await e.engine.run(asked).catch((x) => x.message);
    let err = spans(e.trace, 'remote_fetch').map((s) => s.error).filter(Boolean).join(' ');
    assert.match(err, /failed validation.*plain_sumarizer/); out.push('잘못된 네트워크: 검증 거부 → remote_fetch 오류');
    delete patches.site['/recall_gate.network.json'];
    // (d) 거부된 출처: 가게 매니페스트가 그 출처를 deny_origins 에 넣는다(링크로 적힌 출처는 closed 모드에선 허용 목록에 자동 추가되므로 deny 로 시험)
    patches.shop['/agent-manifest.json'] = (m) => ({ ...m, peer_policy: { mode: 'open', deny_origins: [ORIGINS.site] } });
    const m = mark();
    e = mk(ORIGINS.shop); await e.engine.loadTop();
    text = await e.engine.run(asked).catch((x) => x.message);
    err = spans(e.trace, 'remote_fetch').map((s) => s.error).concat(spans(e.trace, 'tool').map((s) => s.error)).filter(Boolean).join(' ') + text;
    assert.match(err, /allowed_peers; refusing to contact/); assert.equal(since(m, 'site').length, 0);
    out.push('거부된 출처: deny_origins 에 든 피어 → "refusing to contact", 피어 요청 0건');
    // (b) 순환, (c) 한도 초과: 런타임의 실제 함수
    const reg = new RemoteRegistry();
    assert.throws(() => reg.checkCycle(['a::x', 'b::y'], 'a', 'x'), (x) => x.code === 'COMPOSITION_CYCLE');
    assert.throws(() => reg.checkCycle(['1', '2', '3', '4', '5'], 'z', 'z'), (x) => x.code === 'COMPOSITION_DEPTH');
    out.push('순환·깊이 5: COMPOSITION_CYCLE / COMPOSITION_DEPTH');
    const comp = { remoteCalls: 0, peerCalls: new Map(), maxRemoteCalls: 4, maxCallsPerPeer: 1, agentCalls: 0, maxAgentCalls: 24, deadline: Date.now() + 9e4 };
    assert.equal(consumeRemoteBudget(comp, 'p::a'), null);
    assert.match(consumeRemoteBudget(comp, 'p::a'), /already consulted/);
    for (const k of ['q', 'r', 's']) consumeRemoteBudget(comp, `${k}::a`);
    assert.match(consumeRemoteBudget(comp, 't::a'), /per-query limit of 4/);
    comp.agentCalls = 24; assert.match(consumeAgentBudget(comp), /limit of 24/);
    out.push('한도: 같은 피어 2번째·피어 5번째·에이전트 25번째 거부');
    return out.join(' / ');
  });
} finally {
  servers.forEach((s) => s.close());
  globalThis.fetch = realFetch;
}
const n = results.filter(Boolean).length;
console.log(n === 7 ? `SPEC OK ${n}/7` : `SPEC FAIL ${n}/7`);
process.exit(n === 7 ? 0 : 1);
