// 가게가 열린 위치(로컬/공개)에 따라 Recall Gate 주소를 고르고, 두 출처만 허용하는지 확인.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readGateUrl, peerOrigin } from '../shop/gate.js';
import { manifestAllowsPeer } from '../site/runtime/engine.js';

const links = JSON.parse(await readFile(new URL('../shop/links.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(await readFile(new URL('../shop/agent-manifest.json', import.meta.url), 'utf8'));
const fetchLinks = async () => ({ json: async () => links });

test('로컬에서 열면 127.0.0.1:8081, 공개 주소에서 열면 공개 Recall Gate', async () => {
  assert.equal(await readGateUrl(fetchLinks, { hostname: '127.0.0.1' }), 'http://127.0.0.1:8081/recall_gate');
  assert.equal(await readGateUrl(fetchLinks, { hostname: 'recall-gate-shop.soilrist.workers.dev' }), 'https://recall-gate.soilrist.workers.dev/recall_gate');
});

test('허용 출처는 로컬·공개 Recall Gate 둘뿐 (코드와 매니페스트 둘 다)', () => {
  for (const u of ['http://127.0.0.1:8081/recall_gate', 'https://recall-gate.soilrist.workers.dev/recall_gate']) {
    assert.ok(peerOrigin(u)); assert.equal(manifestAllowsPeer(u, manifest), true);
  }
  for (const u of ['https://evil.example/recall_gate', 'https://recall-gate-shop.soilrist.workers.dev/x']) {
    assert.throws(() => peerOrigin(u)); assert.equal(manifestAllowsPeer(u, manifest), false);
  }
});
