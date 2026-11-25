// 리콜 26067 을 실제로 조회해 앱이 뽑은 값과 받아 둔 원문(fixture)을 줄마다 대조한다.
// 쓰는 곳: docs/case-facts.md 표의 "우리 앱 값"·"판정" 칸, site/data/case-26067.json
import { readFileSync, writeFileSync } from 'node:fs';
import { checkRecall } from '../site/recall-core.js';

const root = new URL('../', import.meta.url);
const raw = JSON.parse(readFileSync(new URL('tests/fixtures/cpsc-26067.json', root), 'utf8'));
const rec = Array.isArray(raw) ? raw[0] : raw;
const prod = rec.Products?.[0] ?? {};

const out = await checkRecall({ brand: 'Peloton', product: 'Bike+', model: 'PL02' });
const ev = out.evidence?.[0];
if (out.verdict !== 'RECALL_FOUND' || ev?.recall_number !== '26067') {
  console.error(`조회 실패: ${out.verdict} ${out.reason_code}`);
  process.exit(1);
}
// 카드에 실제로 나오는 글 전부 (여기에 없는 값은 앱이 뽑지 않은 것)
const shown = Object.values(ev).filter((v) => typeof v === 'string').join(' \n ');
const has = (needle) => needle && shown.toLowerCase().includes(String(needle).toLowerCase());

const rows = [
  ['리콜 번호', ev.recall_number, ev.recall_number === rec.RecallNumber],
  ['날짜', ev.recall_date, ev.recall_date === String(rec.RecallDate).slice(0, 10)],
  ['대수', ev.units, ev.units === prod.NumberOfUnits],
  ['제품 이름', ev.title, has('Original Series Bike+')],
  ['대상(모델·일련번호)', ev.target, has('PL02')],
  ['위험', ev.hazard, ev.hazard === rec.Hazards?.[0]?.Name],
  ['신고', ev.injury, ev.injury === rec.Injuries?.[0]?.Name],
  ['조치', ev.remedy, has('free repair') && has('stop using')],
  ['판매', ev.retailer, ev.retailer === rec.Retailers?.[0]?.Name && has('$2,495')],
  ['원문 주소', ev.url, ev.url === rec.URL],
].map(([label, app, ok]) => ({ label, app_value: app, verdict: ok ? '일치' : '불일치' }));

// docs/case-facts.md §1 표의 마지막 두 칸을 채운다
const path = new URL('docs/case-facts.md', root);
const lines = readFileSync(path, 'utf8').split('\n');
const cell = (r) => (r.app_value == null ? '카드에 없음(앱이 뽑지 않음)' : '`' + r.app_value.replace(/\|/g, '/') + '`');
for (const r of rows) {
  const i = lines.findIndex((l) => l.startsWith(`| ${r.label} |`));
  if (i < 0) { console.error(`표에 줄 없음: ${r.label}`); process.exit(1); }
  const c = lines[i].split(/ \| /);
  // | 항목 | 응답 필드 | 원문 값 | 우리 앱 값 | 판정 |  (원문 값 안의 " | " 는 없다)
  const head = c.slice(0, 3).join(' | ');
  lines[i] = `${head} | ${cell(r)} | ${r.verdict} |`;
}
writeFileSync(path, lines.join('\n'));
writeFileSync(new URL('site/data/case-26067.json', root), JSON.stringify({ checked_at: out.checked_at, query_url: out.query_url, rows }, null, 2) + '\n');

for (const r of rows) console.log(`${r.verdict}\t${r.label}`);
const n = rows.filter((r) => r.verdict === '일치').length;
console.log(`CASE ${n}/${rows.length}`);
