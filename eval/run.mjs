// 평가 실행기. 봉인(채점 기준·평가용 셋의 해시)이 다르면 아무것도 하지 않고 멈춘다.
// 사용: node eval/run.mjs --set dev|test|test2 [--root <eval 폴더 사본>] [--out <json 경로>]
// 판정은 site/recall-core.js 의 checkRecall(실제 CPSC 조회). 정답은 items.*.json (build_items.mjs 가 원문으로 정함).
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkSeal } from './seal.mjs';
import { classify, tally } from './score.mjs';
import { runItem, sealFileFor } from './run-item.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const root = opt('--root', fileURLToPath(new URL('.', import.meta.url)));
const set = opt('--set', 'dev');
const outPath = opt('--out', null);

const seal = checkSeal(root, sealFileFor(set));
if (!seal.ok) {
  console.error(`SEAL MISMATCH: ${seal.bad.join(', ')}`);
  process.exit(1);
}
console.log(`SEAL OK (${set})`);

const data = JSON.parse(readFileSync(join(root, `items.${set}.json`), 'utf8'));
const rows = [];
for (const item of data.items) {
  const out = await runItem(item);
  const result = classify(item, out);
  rows.push({ id: item.id, kind: item.kind, result, verdict: out.verdict, reason_code: out.reason_code, evidence: out.evidence.map((e) => e.recall_number) });
  console.log(`${item.id} ${item.kind} → ${out.verdict}/${out.reason_code} = ${result}`);
}
const { counts, names } = tally(rows);
if (outPath) {
  writeFileSync(outPath, JSON.stringify({ set, measured_at: new Date().toISOString(), source: 'us-cpsc', items: rows.length, counts, names, rows }, null, 2) + '\n');
}
const c = counts;
console.log(`EVAL ${set} 적중 ${c.hit} 놓침 ${c.missed} 잘못짚음 ${c.wrong_recall} 리콜쪽보류 ${c.hold_on_recall} | 맞게없음 ${c.correct_none} 잘못잡음 ${c.false_alarm} 없음쪽보류 ${c.hold_on_none} | 맞게보류 ${c.correct_hold} 이유틀림 ${c.hold_wrong_reason} 보류못함 ${c.hold_missed}`);
