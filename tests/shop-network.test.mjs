// 데모 가게 설정 파일 확인: 네트워크가 검증을 통과하고, links.json 이 recall_gate 칸을 채우고, 매니페스트가 그 출처만 허용한다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { AgentNetwork, validateNetwork } from '../site/runtime/kernel.js';
import { parseHocon } from '../site/runtime/hocon.js';
import { manifestAllowsPeer } from '../site/runtime/engine.js';

const read = async (url) => JSON.parse(await readFile(new URL(url, import.meta.url), 'utf8'));

test('가게 네트워크: 검증 오류 0, 2-에이전트, recall_gate 는 링크 칸', async () => {
  const links = await read('../shop/links.json');
  const config = await read('../shop/shop_assistant.network.json');
  config.links = links.networks.shop_assistant;
  const network = new AgentNetwork(parseHocon(JSON.stringify(config)), 'shop_assistant');
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), 'shop_frontman');
  assert.equal(config.tools.length, 2);
  assert.equal(network.classifyTool('recall_gate').kind, 'link');
  assert.equal(network.getLink('recall_gate'), 'http://127.0.0.1:8081/recall_gate');
});

test('가게 매니페스트: Recall Gate 출처만 허용', async () => {
  const manifest = await read('../shop/agent-manifest.json');
  assert.equal(manifestAllowsPeer('http://127.0.0.1:8081/recall_gate', manifest), true);
  assert.equal(manifestAllowsPeer('http://127.0.0.1:9999/x', manifest), false);
});
