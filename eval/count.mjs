// 정답 셋 크기 세기: 세트마다 "리콜 있음/리콜 없음/보류" 개수 (DESIGN §6.2 는 10/10/3).
import { readFileSync, existsSync } from 'node:fs';

const out = [];
for (const set of ['dev', 'test', 'test2', 'test3']) {
  if (!existsSync(new URL(`./items.${set}.json`, import.meta.url))) continue;
  const doc = JSON.parse(readFileSync(new URL(`./items.${set}.json`, import.meta.url)));
  const n = (kind) => doc.items.filter((i) => i.kind === kind).length;
  out.push(`${set} ${n('recall')}/${n('none')}/${n('hold')}`);
}
console.log(out.join(' '));
