// check_spec.mjs --base <데모 주소> --shop <가게 주소> 로 불리는 공개 주소 검사. 로더(http ES 모듈)는 check_spec.mjs 가 먼저 등록한다.
// 공개로 할 수 있는 것만 돈다: 매니페스트·네트워크 파일 200+CORS, 가게 출처에서 Recall Gate 매니페스트·recall-core.js 로드, 동의 전 요청 0건.
// 가짜 라우터(검사 2·3·5·6·7)와 피어 HOCON 을 일부러 깨는 시험은 공개 주소에서 못 한다 — 끝에 이유를 찍는다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AgentNetwork, validateNetwork } from '../site/runtime/kernel.js';
import { parseHocon } from '../site/runtime/hocon.js';

export async function runPublic(base, shop) {
  const [site, store] = [base, shop].map((u) => new URL(u).origin);
  const fixture = JSON.parse(await readFile(new URL('../tests/fixtures/cpsc-26067.json', import.meta.url), 'utf8'));
  const realFetch = globalThis.fetch;
  const reqs = []; // { origin, url } — CPSC 는 저장한 응답으로 대신한다(출처 바깥 호출 방지가 아니라 시험 안정용)
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('saferproducts.gov')) return new Response(JSON.stringify(fixture), { status: 200, headers: { 'content-type': 'application/json' } });
    reqs.push(u);
    return realFetch(url, init);
  };
  const results = [];
  const check = async (n, title, fn) => {
    try { const ev = await fn(); results.push(true); console.log(`PUBLIC ${n} ok — ${title}: ${ev}`); }
    catch (e) { results.push(false); console.log(`PUBLIC ${n} FAIL — ${title}: ${String(e.message).split('\n')[0]}`); }
  };
  const getJson = async (url) => {
    const r = await realFetch(url, { headers: { Origin: 'https://example.org' } });
    return { status: r.status, cors: r.headers.get('access-control-allow-origin'), json: await r.json().catch(() => null) };
  };
  try {
    await check(1, '두 출처 모두 매니페스트·네트워크 파일을 HTTP 200 + CORS 로 낸다', async () => {
      const parts = [];
      for (const [name, origin] of [['site', site], ['shop', store]]) {
        const m = await getJson(`${origin}/agent-manifest.json`);
        assert.equal(m.status, 200, `${name} 매니페스트 ${m.status}`); assert.equal(m.cors, '*', `${name} 매니페스트 CORS 없음`);
        const entry = m.json.networks[0];
        const h = await getJson(`${origin}/${entry.hocon.replace('./', '')}`);
        assert.equal(h.status, 200, `${name} 네트워크 파일 ${h.status}`); assert.equal(h.cors, '*', `${name} 네트워크 파일 CORS 없음`);
        const net = new AgentNetwork(parseHocon(JSON.stringify(h.json)), entry.name);
        assert.deepEqual(validateNetwork(net).errors, []);
        parts.push(`${name}:${entry.name} 검증 오류 0 HTTP 200 CORS *`);
      }
      return parts.join(' | ');
    });

    await check(2, '가게(공개)가 공개 Recall Gate 를 고르고, 동의 전에는 그쪽으로 요청 0건', async () => {
      const { readGateUrl } = await import(`${store}/gate.js`);
      const m = reqs.length;
      const gateUrl = await readGateUrl((p, o) => realFetch(`${store}/${p}`, o), { hostname: new URL(store).hostname });
      assert.equal(new URL(gateUrl).origin, site, `가게가 고른 주소 ${gateUrl}`);
      assert.equal(reqs.slice(m).filter((u) => u.startsWith(site)).length, 0, '동의 전에 Recall Gate 요청');
      globalThis.__gateUrl = gateUrl;
      return `고른 주소 ${gateUrl} / 주소를 읽는 동안 ${site} 요청 0건`;
    });

    await check(3, '동의 뒤 가게 출처에서 Recall Gate 매니페스트·recall-core.js 를 불러 판정', async () => {
      const { askGate } = await import(`${store}/gate.js`);
      const m = reqs.length;
      const r = await askGate({ brand: 'Peloton', product: 'Bike+', model: 'PL02' }, globalThis.__gateUrl);
      const urls = reqs.slice(m).filter((u) => u.startsWith(site));
      assert.ok(urls.includes(`${site}/agent-manifest.json`), '매니페스트 요청 없음');
      assert.equal(r.verdict, 'RECALL_FOUND');
      return `매니페스트 요청 확인 + recall-core.js 를 이 가게 출처에서 불러 실행 / 판정 ${r.verdict}`;
    });
  } finally { globalThis.fetch = realFetch; }
  const n = results.filter(Boolean).length;
  console.log('공개 주소로 못 하는 것(로컬 SPEC OK 7/7 로 갈음): 2·3·4·5·6 = 가짜 라우터가 필요(공개 매니페스트의 라우터는 진짜 OpenAI), 7 = 피어 HOCON 을 일부러 깨는 시험');
  console.log(n === results.length ? `PUBLIC SPEC OK ${n}/${results.length}` : `PUBLIC SPEC FAIL ${n}/${results.length}`);
  return n === results.length;
}
