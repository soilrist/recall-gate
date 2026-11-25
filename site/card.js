// 판정 카드 그리기 (DESIGN §3.1·§5·§7) — 값은 전부 판정 결과(evidence)에서만 가져온다.

export const DISCLAIMER = 'This is a lookup, not a safety certification. Confirm on the official notice.';
const DASH = '—';

const LABELS = {
  RECALL_FOUND: { icon: '▲', word: 'Recall found', cls: 'recall' },
  NO_MATCH: { icon: '○', word: 'No match', cls: 'nomatch' },
  HOLD: { icon: '■', word: 'On hold', cls: 'hold' },
};

// 보류 이유별 "다음에 할 일" 한 줄 (DESIGN §4.2 — 결정은 사람)
export const NEXT_STEP = {
  AMBIGUOUS_MODEL: 'What to do next: add the exact model number from the product label or box, then check again.',
  CONFLICT: 'What to do next: open the official notices below and compare them with your product; do not rely on this lookup alone.',
  NO_DATA: 'What to do next: try again in a moment, or search the CPSC recall list yourself before you pay.',
};

function el(doc, tag, props = {}, text) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

/** 근거 항목은 recall_number 와 url 이 둘 다 있을 때만 그린다 (DESIGN §4.3). */
export function drawableEvidence(result) {
  return (result?.evidence ?? []).filter((e) => e?.recall_number && e?.url);
}

function safeUrl(url) {
  return /^https:\/\/www\.cpsc\.gov\//.test(String(url)) ? String(url) : null;
}

const LONG = 160; // 이보다 긴 글은 접는다 (대략 두 줄)
function longCell(doc, v) {
  const dd = el(doc, 'dd');
  const text = v || DASH;
  if (text.length <= LONG) { dd.textContent = text; return dd; }
  const d = el(doc, 'details');
  d.append(el(doc, 'summary', {}, `${text.slice(0, LONG).trimEnd()}…`), el(doc, 'p', {}, text));
  dd.append(d);
  return dd;
}

export function renderCard(doc, result) {
  const label = LABELS[result?.verdict] ?? LABELS.HOLD;
  const card = el(doc, 'section', { class: `card ${label.cls}`, 'aria-live': 'polite', 'data-verdict': result?.verdict ?? 'HOLD' });
  const head = el(doc, 'h2', { class: 'verdict' });
  head.append(el(doc, 'span', { class: 'icon', 'aria-hidden': 'true' }, label.icon), ` ${label.word}`);
  card.append(head, el(doc, 'p', { class: 'reason' }, result?.reason ?? DASH));

  if (result?.verdict === 'HOLD') {
    card.append(el(doc, 'p', { class: 'next-step' }, NEXT_STEP[result?.reason_code] ?? NEXT_STEP.NO_DATA));
  }

  const rows = drawableEvidence(result);
  for (const e of rows) {
    const box = el(doc, 'dl', { class: 'evidence' });
    const add = (k, v) => { box.append(el(doc, 'dt', {}, k), el(doc, 'dd', {}, v || DASH)); };
    add('Recall number', e.recall_number);
    add('Date', e.recall_date);
    add('Title', e.title);
    add('Units', e.units);
    add('Remedy', e.remedy);
    add('Hazard', e.hazard);
    for (const [k, v] of [['Product', e.target], ['Reports', e.injury], ['Sold at', e.retailer]]) {
      box.append(el(doc, 'dt', {}, k), longCell(doc, v));
    }
    const link = el(doc, 'a', { rel: 'noopener', target: '_blank', class: 'source-link' }, 'Official notice');
    const href = safeUrl(e.url);
    if (href) link.setAttribute('href', href);
    const dd = el(doc, 'dd');
    dd.append(link);
    box.append(el(doc, 'dt', {}, 'Source'), dd);
    card.append(box);
  }

  const meta = el(doc, 'p', { class: 'meta' });
  meta.append(`Checked at ${result?.checked_at ?? DASH} · `);
  const q = el(doc, 'code', { class: 'query-url' }, result?.query_url ?? DASH);
  meta.append(q);
  card.append(meta, el(doc, 'p', { class: 'disclaimer' }, DISCLAIMER));
  return card;
}
