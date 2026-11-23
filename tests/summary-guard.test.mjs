// M1-09: 틀린 숫자를 말하는 가짜 모델의 요약은 숨기고, 카드 값은 그대로 둔다.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { checkRecall } from '../site/recall-core.js';
import { renderCard } from '../site/card.js';
import { checkSummary } from '../site/summary-guard.js';
import { ScriptedModel } from './scripted_model.mjs';

const fixture = JSON.parse(await readFile(new URL('./fixtures/cpsc-26067.json', import.meta.url), 'utf8'));
const lookup = () => checkRecall({ brand: 'Peloton', product: 'Bike+', model: 'PL02' }, { fetchImpl: async () => ({ ok: true, json: async () => fixture }) });

// 카드를 그릴 때 쓰는 아주 작은 가짜 문서
const fakeDoc = { createElement: (tag) => ({ tag, kids: [], attrs: {}, textContent: '', setAttribute(k, v) { this.attrs[k] = v; }, append(...k) { this.kids.push(...k); } }) };
const textOf = (n) => (typeof n === 'string' ? n : [n.textContent, ...n.kids.map(textOf)].join(' '));

test('카드의 units 값은 그대로 "About 833,000" 이다 (요약과 무관)', async () => {
  const result = await lookup();
  assert.equal(result.evidence[0].units, 'About 833,000');
  assert.match(textOf(renderCard(fakeDoc, result)), /About 833,000/);
});

test('틀린 대수(900,000)를 말하는 가짜 모델 요약은 숨긴다', async () => {
  const result = await lookup();
  const model = new ScriptedModel([{ text: 'About 900,000 bikes were recalled.' }]);
  const reply = await model.chat({ tools: [], messages: [] });
  const verdict = checkSummary(reply.content, result);
  assert.equal(verdict.show, false);
  assert.deepEqual(verdict.extra, [900000]);
  // 카드는 요약을 숨겨도 값이 남는다
  assert.match(textOf(renderCard(fakeDoc, result)), /About 833,000/);
});

test('카드와 같은 숫자·날짜·번호는 요약에 보인다', async () => {
  const result = await lookup();
  const ok = checkSummary('Recall 26067 covers about 833,000 bikes, announced on November 6, 2025.', result);
  assert.equal(ok.show, true);
  assert.equal(checkSummary('No numbers here.', result).show, true);
  assert.equal(checkSummary('Recall 26068 covers it.', result).show, false);
});
