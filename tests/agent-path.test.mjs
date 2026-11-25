// 에이전트 경로 한 바퀴를 키 없이 확인한다: front → recall_finder → website_check_recall → plain_summarizer.
// 실제 런타임(runAgent)과 실제 site action 을 쓰고, LLM 자리에는 ScriptedModel, CPSC 자리에는 저장한 응답을 둔다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { ActionRegistry } from '../site/runtime/actions.js';
import { AgentNetwork, validateNetwork } from '../site/runtime/kernel.js';
import { parseHocon } from '../site/runtime/hocon.js';
import { runAgent } from '../site/runtime/runner.js';
import { TraceBus } from '../site/runtime/trace.js';
import { registerActions } from '../site/site-actions.js';
import { ScriptedModel } from './scripted_model.mjs';

const NETWORK = 'recall_gate';
const BASE = 'http://localhost:8080';
const read = async (url) => JSON.parse(await readFile(new URL(url, import.meta.url), 'utf8'));

async function build(model) {
  const config = await read('../site/recall_gate.network.json');
  const manifest = await read('../site/agent-manifest.json');
  const network = new AgentNetwork(parseHocon(JSON.stringify(config)), NETWORK);
  assert.deepEqual(validateNetwork(network).errors, []);
  const registry = new ActionRegistry();
  await registerActions({ register: registry.register.bind(registry, { base: BASE, network: NETWORK }) });
  return {
    network, manifest, actions: registry, baseOrigin: BASE, displayOrigin: new URL(BASE).host,
    trace: new TraceBus(), isTop: true, frontMan: network.findFrontMan(), history: [], llm: model,
  };
}

test('에이전트 한 바퀴: 도구 인자 brand·model 과 결과 verdict 를 확인한다', async () => {
  const fixture = await read('./fixtures/cpsc-26067.json');
  const urls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => { urls.push(String(url)); return { ok: true, json: async () => fixture }; };
  try {
    const model = new ScriptedModel([
      { tool: 'recall_finder', arguments: { request: 'Is the Peloton Bike+ model PL02 recalled?' } },
      { tool: 'website_check_recall', arguments: { brand: 'Peloton', product: 'Bike+', model: 'PL02' } },
      { text: 'Verdict found.' },
      { tool: 'plain_summarizer', arguments: { request: 'Verdict found.' } },
      { text: 'Checked CPSC. A recall was found. Confirm on the official notice.' },
      { text: 'A recall was found. Please confirm on the official notice.' },
    ]);
    const ctx = await build(model);
    const result = await runAgent(ctx, ctx.frontMan, 'Is the Peloton Bike+ model PL02 recalled?', null, []);

    assert.equal(model.calls.length, 6);
    // 두 번째 호출(recall_finder 차례)에는 조회 도구가 보이고, 앞 에이전트에게는 하위 에이전트 둘이 보인다.
    assert.ok(model.toolNames(0).includes('recall_finder') && model.toolNames(0).includes('plain_summarizer'));
    assert.ok(model.toolNames(1).includes('website_check_recall'));
    // 조회 인자가 CPSC 주소까지 갔다.
    // 브랜드로 두 번(ProductName·RecallTitle, M4-12), 모델로 한 번 (M2-05)
    assert.equal(urls.length, 3);
    assert.match(decodeURIComponent(urls[0]), /Peloton/);
    assert.match(decodeURIComponent(urls[1]), /RecallTitle=Peloton/);
    assert.match(decodeURIComponent(urls[2]), /PL02/);
    // recall_finder 가 받은 도구 결과의 verdict 는 코드가 정한 값이다.
    const toolResult = model.toolResults(2)[0];
    assert.equal(toolResult.status, 'succeeded');
    assert.equal(toolResult.result.verdict, 'RECALL_FOUND');
    assert.equal(toolResult.result.evidence[0].recall_number, '26067');
    assert.match(result.text, /recall was found/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('모델이 도구에 모델명을 지어 넣지 않으면 코드가 HOLD 로 둔다', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => [] });
  try {
    const model = new ScriptedModel([
      { tool: 'recall_finder', arguments: { request: 'Check a Peloton bike for me' } },
      { tool: 'website_check_recall', arguments: { brand: 'Peloton', product: 'bike', model: '' } },
      { text: 'On hold.' },
      { text: 'It is on hold.' },
    ]);
    const ctx = await build(model);
    await runAgent(ctx, ctx.frontMan, 'Check a Peloton bike for me', null, []);
    assert.equal(model.toolResults(2)[0].result.verdict, 'HOLD');
  } finally {
    globalThis.fetch = realFetch;
  }
});
