import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runItem, sealFileFor } from '../eval/run-item.mjs';

test('sourceDown 항목은 조회를 실패시켜 HOLD/NO_DATA 가 나온다', async () => {
  let called = 0;
  const out = await runItem(
    { id: 'X', kind: 'hold', input: { brand: 'Milwaukee', product: 'impact wrench', model: '2767-20', sourceDown: true } },
    { fetchImpl: async () => { called++; return { ok: true, json: async () => [] }; } },
  );
  assert.equal(out.verdict, 'HOLD');
  assert.equal(out.reason_code, 'NO_DATA');
  assert.equal(called, 0, '주입한 fetch 가 아니라 실패하는 fetch 를 썼다');
});
test('sourceDown 이 아니면 주어진 fetch 를 그대로 쓴다', async () => {
  let called = 0;
  await runItem({ id: 'Y', kind: 'none', input: { brand: 'A', product: 'b', model: 'C-1' } }, { fetchImpl: async () => { called++; return { ok: true, json: async () => [] }; } });
  assert.ok(called > 0);
});
test('봉인 파일 이름: v1 은 SEAL.txt, test2 는 SEAL2.txt', () => {
  assert.equal(sealFileFor('dev'), 'SEAL.txt');
  assert.equal(sealFileFor('test'), 'SEAL.txt');
  assert.equal(sealFileFor('test2'), 'SEAL2.txt');
  assert.equal(sealFileFor('test3'), 'SEAL3.txt');
});
