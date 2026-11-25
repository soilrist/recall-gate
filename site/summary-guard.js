// 요약 숫자 대조 (DESIGN §4.3) — LLM 요약 속 숫자가 카드 값에 없으면 요약을 숨기고 카드만 보인다.
// 순수 함수. 숫자만 본다(문장 뜻은 보지 않는다).

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

function numbersIn(text) {
  const out = new Set();
  for (const raw of String(text ?? '').match(NUMBER) ?? []) {
    const n = Number(raw.replace(/,/g, '').replace(/[.]$/, ''));
    if (Number.isFinite(n)) out.add(n);
  }
  return out;
}

/** 카드에 보이는 값(근거 항목·사유)에서 나온 숫자 집합. */
export function cardNumbers(result) {
  const parts = [result?.reason];
  for (const e of result?.evidence ?? []) {
    parts.push(e?.recall_number, e?.recall_date, e?.title, e?.units, e?.remedy, e?.hazard, e?.target, e?.injury, e?.retailer);
  }
  return numbersIn(parts.filter((p) => p != null).join(' '));
}

/** 요약 속 숫자가 전부 카드에 있으면 {show:true}. 하나라도 없으면 {show:false, extra:[…]}. */
export function checkSummary(summary, result) {
  const allowed = cardNumbers(result);
  const extra = [...numbersIn(summary)].filter((n) => !allowed.has(n));
  return extra.length ? { show: false, extra } : { show: true, extra: [] };
}
