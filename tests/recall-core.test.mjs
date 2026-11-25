import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { judge, normalizeModel, checkRecall, buildQueryUrl } from '../site/recall-core.js';

const load = async (n) => JSON.parse(await readFile(new URL(`./fixtures/cpsc-${n}.json`, import.meta.url), 'utf8'));
const ctx = { checkedAt: '2026-11-23T00:00:00Z', queryUrl: 'https://example.test/q' };
const all = async () => [...(await load(26067)), ...(await load(23201)), ...(await load(21702))];

test('RECALL_FOUND: PL02 는 26067 한 건에만 걸린다', async () => {
  const r = judge({ brand: 'Peloton', product: 'Bike+', model: 'PL02' }, await all(), ctx);
  assert.equal(r.verdict, 'RECALL_FOUND');
  assert.equal(r.evidence.length, 1);
  assert.equal(r.evidence[0].recall_number, '26067');
  assert.equal(r.evidence[0].recall_date, '2025-11-06');
  assert.match(r.evidence[0].url, /^https:\/\/www\.cpsc\.gov\//);
  assert.equal(r.checked_at, ctx.checkedAt);
});

test('NO_MATCH: 모델 PL99 는 기록이 없고 "안전" 이라고 쓰지 않는다', async () => {
  const r = judge({ brand: 'Peloton', product: 'Bike', model: 'PL99' }, await all(), ctx);
  assert.equal(r.verdict, 'NO_MATCH');
  assert.deepEqual(r.evidence, []);
  assert.match(r.reason, /No matching recall record found in CPSC as of 2026-11-23/);
  assert.doesNotMatch(r.reason, /safe/i);
});

test('NO_MATCH: 출처가 빈 배열로 정상 응답해도 브랜드·모델이 있으면 NO_MATCH', () => {
  assert.equal(judge({ brand: 'Acme', product: 'Lamp', model: 'LX-100' }, [], ctx).verdict, 'NO_MATCH');
});

test('AMBIGUOUS_MODEL: 모델 없는 "Peloton bike" 는 보류, 기록은 보여 준다', async () => {
  const r = judge({ brand: 'Peloton', product: 'bike', model: '' }, await all(), ctx);
  assert.equal(r.verdict, 'HOLD');
  assert.equal(r.reason_code, 'AMBIGUOUS_MODEL');
  assert.equal(r.evidence.length, 3);
});

test('AMBIGUOUS_MODEL: 너무 짧은 모델 토큰("X", "2")', async () => {
  for (const model of ['X', '2', '10']) {
    assert.equal(judge({ brand: 'Peloton', model }, await all(), ctx).reason_code, 'AMBIGUOUS_MODEL', model);
  }
  assert.equal(normalizeModel('PL02'), 'pl02');
  assert.equal(normalizeModel('PL-02'), 'pl02');
  assert.equal(normalizeModel('Bike'), 'bike');
});

test('CONFLICT: 모델 토큰이 두 건에 걸리면 보류', async () => {
  const [a] = await load(26067);
  const twin = { ...a, RecallNumber: '99999' };
  const r = judge({ brand: 'Peloton', model: 'PL02' }, [a, twin], ctx);
  assert.equal(r.verdict, 'HOLD');
  assert.equal(r.reason_code, 'CONFLICT');
  assert.deepEqual(r.evidence.map((e) => e.recall_number), ['26067', '99999']);
});

test('CONFLICT: 근거는 최대 3건까지만', async () => {
  const [a] = await load(26067);
  const many = [1, 2, 3, 4, 5].map((i) => ({ ...a, RecallNumber: String(i) }));
  assert.equal(judge({ brand: 'Peloton', model: 'PL02' }, many, ctx).evidence.length, 3);
});

test('NO_DATA: 출처 오류·시간 초과(null)·빈 입력·출처 밖 종류', async () => {
  const input = { brand: 'Peloton', model: 'PL02' };
  assert.equal(judge(input, null, ctx).reason_code, 'NO_DATA');
  assert.equal(judge(input, { error: 'timeout' }, ctx).reason_code, 'NO_DATA');
  assert.equal(judge({ brand: ' ', product: '', model: '' }, await all(), ctx).reason_code, 'NO_DATA');
  assert.equal(judge({ ...input, outOfScope: true }, await all(), ctx).reason_code, 'NO_DATA');
});

test('근거 항목은 응답 값 그대로이고 없는 값은 null', async () => {
  const [a] = await load(26067);
  const r = judge({ brand: 'Peloton', model: 'PL02' }, [a], ctx);
  assert.deepEqual(Object.keys(r.evidence[0]),
    ['recall_number', 'recall_date', 'title', 'units', 'remedy', 'hazard', 'target', 'injury', 'retailer', 'url']);
  assert.equal(r.evidence[0].title, a.Title);
  assert.equal(r.evidence[0].units, a.Products[0].NumberOfUnits);
  assert.equal(r.evidence[0].injury, a.Injuries?.[0]?.Name || null);
  assert.equal(r.evidence[0].retailer, a.Retailers?.[0]?.Name || null);
  assert.equal(r.evidence[0].target, (a.Products[0].Description || a.Products[0].Name || null));
  const bare = judge({ brand: 'P', model: 'PL02' }, [{ RecallNumber: '1', Title: 'PL02 thing' }], ctx);
  assert.equal(bare.evidence[0].url, null);
});

const peloton = { brand: 'Peloton', product: 'Bike+', model: 'PL02' };
const fixedNow = () => new Date('2026-11-23T00:00:00Z');
const okFetch = (body) => async () => ({ ok: true, json: async () => body });

test('checkRecall: 시간 초과면 HOLD/NO_DATA (테스트용 20ms)', async () => {
  const hang = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
  const r = await checkRecall(peloton, { fetchImpl: hang, now: fixedNow, timeoutMs: 20 });
  assert.equal(r.verdict, 'HOLD');
  assert.equal(r.reason_code, 'NO_DATA');
  assert.equal(r.checked_at, '2026-11-23T00:00:00.000Z');
});

test('checkRecall: HTTP 500 이면 HOLD/NO_DATA', async () => {
  const r = await checkRecall(peloton, { fetchImpl: async () => ({ ok: false, status: 500 }), now: fixedNow });
  assert.equal(r.verdict, 'HOLD');
  assert.equal(r.reason_code, 'NO_DATA');
});

test('checkRecall: 빈 배열이면 NO_MATCH (브랜드·모델 있음), 주소가 기록에 남는다', async () => {
  const r = await checkRecall(peloton, { fetchImpl: okFetch([]), now: fixedNow });
  assert.equal(r.verdict, 'NO_MATCH');
  assert.equal(r.query_url, buildQueryUrl(peloton));
  assert.match(r.query_url, /ProductName=Peloton$/);
});

test('checkRecall: 기록이 있으면 RECALL_FOUND 와 근거 번호', async () => {
  const r = await checkRecall(peloton, { fetchImpl: okFetch(await load(26067)), now: fixedNow });
  assert.equal(r.verdict, 'RECALL_FOUND');
  assert.equal(r.evidence[0].recall_number, '26067');
});

test('checkRecall: 빈 입력은 네트워크를 부르지 않는다', async () => {
  let called = false;
  const r = await checkRecall({}, { fetchImpl: async () => { called = true; return { ok: true, json: async () => [] }; }, now: fixedNow });
  assert.equal(called, false);
  assert.equal(r.reason_code, 'NO_DATA');
});

test('checkRecall: 모델로도 부르고 번호로 합친다 (브랜드 조회에 안 걸리는 기록)', async () => {
  const urls = [];
  const byBrand = [{ RecallNumber: '1', Title: 'Other', Products: [{ Name: 'x' }] }];
  const byModel = [{ RecallNumber: '2', Title: 'Acme Recalls Planers', Products: [{ Name: 'G0815 15" Planers' }] }];
  const fetchImpl = async (url) => { urls.push(String(url)); return { ok: true, json: async () => (/G0815$/.test(url) ? byModel : byBrand) }; };
  const r = await checkRecall({ brand: 'Acme', product: 'planer', model: 'G0815' }, { fetchImpl, now: fixedNow });
  assert.equal(urls.length, 3); // ProductName=브랜드, RecallTitle=브랜드, ProductName=모델
  assert.equal(r.verdict, 'RECALL_FOUND');
  assert.equal(r.evidence[0].recall_number, '2');
});
test('checkRecall: 둘 중 하나라도 실패하면 HOLD/NO_DATA', async () => {
  const fetchImpl = async (url) => (/G0815$/.test(url) ? { ok: false, status: 500 } : { ok: true, json: async () => [] });
  const r = await checkRecall({ brand: 'Acme', product: 'planer', model: 'G0815' }, { fetchImpl, now: fixedNow });
  assert.equal(r.verdict, 'HOLD');
  assert.equal(r.reason_code, 'NO_DATA');
});

test('EX-D112-05 모양(글자·숫자 세 조각)도 기록에서 찾는다', () => {
  const rec = { RecallNumber: '1', Title: 'Widget recalled', Products: [{ Name: 'Widget EX D112 05 model' }] };
  assert.equal(judge({ brand: 'Acme', product: 'Widget', model: 'EX-D112-05' }, [rec], ctx).verdict, 'RECALL_FOUND');
});

test('붙여서 생긴 엉뚱한 낱말로 잘못 잡지 않음', () => {
  const rec = { RecallNumber: '2', Title: 'Widget recalled', Products: [{ Name: 'Widget EX D112 06 model' }] };
  assert.equal(judge({ brand: 'Acme', product: 'Widget', model: 'EX-D112-05' }, [rec], ctx).verdict, 'NO_MATCH');
});

// M4-12: 상품 이름에 브랜드가 없고 제목에만 있는 기록 (v2 놓침 24113 모양)
const titleOnly = { RecallNumber: '24113', Title: 'Acme Recalls Exercise Bikes', Products: [{ Name: 'Exercise bike', Model: 'EB-9000' }] };
const otherModel = { RecallNumber: '24114', Title: 'Acme Recalls Treadmills', Products: [{ Name: 'Treadmill', Model: 'TM-5500' }] };
const byField = (title, name) => async (url) => ({ ok: true, json: async () => (/RecallTitle=/.test(url) ? title : name) });

test('M4-12: 상품 이름에 브랜드가 없는 기록도 RecallTitle 조회로 찾는다', async () => {
  const r = await checkRecall({ brand: 'Acme', product: 'Exercise bike', model: 'EB-9000' }, { fetchImpl: byField([titleOnly, otherModel], []), now: fixedNow });
  assert.equal(r.verdict, 'RECALL_FOUND');
  assert.equal(r.evidence[0].recall_number, '24113');
});
test('M4-12: 같은 브랜드의 다른 모델은 RECALL_FOUND 가 아니다', async () => {
  const r = await checkRecall({ brand: 'Acme', product: 'Exercise bike', model: 'EB-7777' }, { fetchImpl: byField([titleOnly, otherModel], []), now: fixedNow });
  assert.equal(r.verdict, 'NO_MATCH');
});
test('M4-12: 두 조회 중 하나만 실패해도 "리콜 없음" 으로 말하지 않는다', async () => {
  for (const failing of [/RecallTitle=/, /ProductName=Acme/]) {
    const fetchImpl = async (url) => (failing.test(url) ? { ok: false, status: 500 } : { ok: true, json: async () => [] });
    const r = await checkRecall({ brand: 'Acme', product: 'Exercise bike', model: 'EB-9000' }, { fetchImpl, now: fixedNow });
    assert.equal(r.verdict, 'HOLD');
    assert.equal(r.reason_code, 'NO_DATA');
  }
});
