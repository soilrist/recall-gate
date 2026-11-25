// Every number on eval.html comes from data/*.json — nothing is typed into the page.
import { maskOn, makeMasker, showNote } from './mask.js';
const get = async (p) => (await fetch(p)).json();
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const table = (head, rows) => {
  const t = el('table'); const h = el('tr');
  for (const c of head) h.append(el('th', c));
  t.append(h);
  for (const r of rows) { const tr = el('tr'); for (const c of r) tr.append(el('td', c)); t.append(tr); }
  return t;
};
const CASE_EN = { '리콜 번호': 'Recall number', '날짜': 'Date', '대수': 'Units', '제품 이름': 'Notice title', '대상(모델·일련번호)': 'Model / serial', '위험': 'Hazard', '신고': 'Incident reports', '조치': 'Remedy', '판매': 'Sales period and price', '원문 주소': 'Notice URL' };
const MEASURE = [
  ['hit', 'Recall exists: found'], ['missed', 'Recall exists: missed'], ['wrong_recall', 'Recall exists: wrong record'], ['hold_on_recall', 'Recall exists: answered HOLD'],
  ['correct_none', 'No recall: NO_MATCH'], ['false_alarm', 'No recall: wrongly RECALL_FOUND'], ['hold_on_none', 'No recall: answered HOLD'],
  ['correct_hold', 'Should HOLD: held'], ['hold_wrong_reason', 'Should HOLD: wrong reason'], ['hold_missed', 'Should HOLD: not held'],
];

const [ev, ev2, ev3, cs, tg] = await Promise.all([get('data/eval.json'), get('data/eval2.json'), get('data/eval3.json'), get('data/case-26067.json'), get('data/targets.json')]);

const caseBox = document.getElementById('case');
const matched = cs.rows.filter((r) => r.verdict === '일치').length;
caseBox.append(
  el('p', `Checked ${cs.checked_at} against the live CPSC API. ${matched} of ${cs.rows.length} rows match the official notice; ${matched < cs.rows.length ? 'the rest are shown as "not extracted" because the card does not show that field.' : 'every row matches.'}`),
  table(['Field', 'Value our app shows', 'Result'], cs.rows.map((r) => [
    CASE_EN[r.label] ?? r.label,
    r.app_value ?? 'not shown on the card',
    r.verdict === '일치' ? 'match' : 'not extracted',
  ])),
);

const measuredTable = (box, d) => box.append(
  el('p', `Test set: ${d.items} items, run once on ${d.measured_at}. Source: ${d.source}.`),
  table(['Outcome', 'Count', 'Items'], MEASURE.map(([k, label]) => [label, String(d.counts[k]), (d.names[k] ?? []).join(', ') || '—'])),
);
measuredTable(document.getElementById('measured'), ev);
measuredTable(document.getElementById('measured2'), ev2);
measuredTable(document.getElementById('measured3'), ev3);

const tBox = document.getElementById('targets');
tBox.append(
  el('p', tg.note),
  table(['Goal', 'Target', 'v1 measured', 'v1 met?', 'v2 measured', 'v2 met?', 'v3 measured', 'v3 met?'], tg.rows.map((r) => {
    const a = ev.counts[r.count_key]; const b = ev2.counts[r.count_key]; const c = ev3.counts[r.count_key];
    return [r.label, r.target, String(a), a <= r.limit ? 'met' : 'NOT met', String(b), b <= r.limit ? 'met' : 'NOT met', String(c), c <= r.limit ? 'met' : 'NOT met'];
  })),
);

// ?mask=1 (녹화용): 사례 표의 상품·브랜드·가게 이름을 가린다. 번호·숫자·판정은 그대로.
if (maskOn()) {
  const masker = makeMasker();
  const val = (label) => cs.rows.find((r) => r.label === label)?.app_value ?? '';
  const brand = /^(.+?) Recalls?\b/.exec(val('제품 이름'))?.[1];
  const target = val('대상(모델·일련번호)');
  const model = /\bModel (\S+)/.exec(target)?.[1];
  const product = brand ? target.replace(brand, '').replace(/\s*Model \S+$/, '').trim() : '';
  masker.add(brand, product, model); masker.addRetailer(val('판매'));
  showNote();
  masker.watch(document.body);
}
