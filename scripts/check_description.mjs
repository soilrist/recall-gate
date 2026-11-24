// 제출 글의 숫자가 근거 파일에 있는지 대조한다. 사용: node scripts/check_description.mjs [글 경로]
import { readFileSync } from 'node:fs';
const file = process.argv[2] || '제출본/devpost-description.md';
const text = readFileSync(file, 'utf8');
const ev = JSON.parse(readFileSync('site/data/eval.json', 'utf8'));
const facts = readFileSync('docs/case-facts.md', 'utf8');
const design = readFileSync('docs/DESIGN.md', 'utf8');
const readme = readFileSync('README.md', 'utf8');
// 근거: eval.json 개수, 사례 사실, 측정 절(§6.3), 마지막 검사 출력(README 가 인용하는 명령 결과)
const c = ev.counts;
const evalNums = new Set([ev.items, c.hit, c.missed, c.wrong_recall, c.correct_none, c.false_alarm, c.correct_hold, c.hold_missed,
  c.hit + c.missed + c.wrong_recall, c.correct_none + c.false_alarm, c.correct_hold + c.hold_missed].map(String));
const corpus = facts + '\n' + design.slice(design.indexOf('### 6.3'), design.indexOf('## 7.'));
const allowedLiteral = new Set(['7/7', '33', '0', '6', '360', '2', '3', '1']); // 7/7 SPEC OK, npm test 33, FRESH 6/0, 360px 폭(§7), 문장 속 서수
const body = text.replace(/`[0-9a-f]{40}`/g, '').replace(/\bEX-D112-05\b/g, '').replace(/Profile 0\.2/g, '');
const tokens = [...body.matchAll(/\d[\d,.\/-]*\d|\d/g)].map(m => m[0].replace(/[.,]$/, ''));
const bad = [];
for (const t of tokens) {
  if (evalNums.has(t) || allowedLiteral.has(t) || corpus.includes(t) || readme.includes(t)) continue;
  bad.push(t);
}
console.log('numbers checked:', tokens.length);
if (bad.length) { console.log('NOT FOUND:', [...new Set(bad)].join(' ')); process.exit(1); }
console.log('DESCRIPTION NUMBERS OK');
