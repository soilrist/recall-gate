// 네트워크·매니페스트·site action 이 런타임의 실제 검증 함수와 맞는지 본다 (LLM 호출 없음).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { AgentNetwork, validateNetwork } from '../site/runtime/kernel.js';
import { parseHocon } from '../site/runtime/hocon.js';
import { ActionRegistry } from '../site/runtime/actions.js';
import { registerActions, SiteActions } from '../site/site-actions.js';

const read = async (p) => JSON.parse(await readFile(new URL(`../site/${p}`, import.meta.url), 'utf8'));
const load = async () => ({ config: await read('recall_gate.network.json'), manifest: await read('agent-manifest.json') });

test('네트워크가 런타임 검증을 오류 0 으로 통과, 앞 에이전트는 gate_frontman', async () => {
  const { config, manifest } = await load();
  const net = new AgentNetwork(parseHocon(JSON.stringify(config)), 'recall_gate');
  const v = validateNetwork(net);
  assert.deepEqual(v.errors, []);
  assert.equal(net.findFrontMan(), 'gate_frontman');
  assert.equal(manifest.networks[0].front_man, net.findFrontMan());
  assert.deepEqual(config.tools.map((t) => t.name), ['gate_frontman', 'recall_finder', 'plain_summarizer']);
});

test('하위 에이전트 이름을 틀리게 한 사본은 검증에서 거부된다', async () => {
  const { config } = await load();
  const bad = structuredClone(config);
  bad.tools[0].tools = ['recall_finder', 'plain_sumarizer'];
  const v = validateNetwork(new AgentNetwork(bad, 'recall_gate'));
  assert.equal(v.errors.length, 1);
  assert.match(v.errors[0], /missing tool 'plain_sumarizer'/);
});

test('에이전트가 없는 사본은 거부된다', async () => {
  const { config } = await load();
  const bad = { ...config, tools: [] };
  assert.ok(validateNetwork(new AgentNetwork(bad, 'recall_gate')).errors.length > 0);
});

test('매니페스트: 도구 이름이 등록된 action 과 같고 네트워크 이름이 links.json 과 맞다', async () => {
  const { manifest } = await load();
  const links = await read('links.json');
  const wk = await read('.well-known/nsdeploy.json');
  const registry = new ActionRegistry();
  const scope = { base: 'http://localhost:8080', network: 'recall_gate' };
  registerActions({ register: (d) => registry.register(scope, d) });
  const names = registry.catalog(scope).map((a) => a.name).sort();
  assert.deepEqual(names, [...manifest.actions.agentTools].sort());
  assert.ok(Object.hasOwn(links.networks, manifest.networks[0].name));
  assert.equal(wk.networks[0].name, manifest.networks[0].name);
  assert.equal(manifest.peer_policy.mode, 'closed');
  assert.equal(JSON.stringify([manifest, links, wk]).match(/\bsk-|api[_-]?key/i), null);
});

test('get_recall: 번호로 한 건을 그대로 복사하고, 이상한 번호·출처 오류는 found false', async () => {
  const fixture = JSON.parse(await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8'));
  const ok = async () => ({ ok: true, json: async () => fixture });
  const hit = await SiteActions.getRecall({ recall_number: '26067' }, { fetchImpl: ok });
  assert.equal(hit.found, true);
  assert.equal(hit.evidence.recall_number, '26067');
  assert.match(hit.evidence.url, /^https:\/\/www\.cpsc\.gov\//);
  const miss = await SiteActions.getRecall({ recall_number: '99999' }, { fetchImpl: ok });
  assert.equal(miss.found, false);
  const bad = await SiteActions.getRecall({ recall_number: '26067; drop' }, { fetchImpl: ok });
  assert.equal(bad.ok, false);
  const down = await SiteActions.getRecall({ recall_number: '26067' }, { fetchImpl: async () => ({ ok: false }) });
  assert.equal(down.ok, false);
});
