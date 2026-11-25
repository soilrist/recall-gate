// 리콜 판정 규칙 (DESIGN §4.2) — LLM 밖의 순수 함수. 네트워크·시계를 직접 부르지 않는다.

export const MAX_EVIDENCE = 3; // DESIGN §6.1 카드에 보이는 기록 수
export const MIN_MODEL_LENGTH = 3; // DESIGN §6.1 모델 토큰 최소 길이
export const MAX_FIELD_LENGTH = 80; // DESIGN §6.1 입력 길이
export const FETCH_TIMEOUT_MS = 8000; // DESIGN §6.1 조회 시간 초과
export const CPSC_URL = 'https://www.saferproducts.gov/RestWebServices/Recall';
export const MAX_JOIN_WORDS = 4; // DESIGN §6.1 붙여 보는 이웃 낱말 수
const SOURCE_ID = 'us-cpsc';

/** 글자를 소문자 낱말 목록으로 쪼갠다 (글자·숫자만). */
function words(text) {
  return String(text ?? '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/** 모델 토큰: 글자·숫자만 남긴 소문자. 너무 짧거나 흔하면 빈 글자로 돌려 "모델 없음" 취급. */
export function normalizeModel(model) {
  const token = words(model).join('');
  if (token.length < MIN_MODEL_LENGTH) return '';
  const mixed = /[a-z]/.test(token) && /[0-9]/.test(token);
  // 3글자는 글자+숫자 섞임만, 아니면 4글자 이상 (DESIGN §6.1)
  if (token.length === MIN_MODEL_LENGTH && !mixed) return '';
  return token;
}

/** 기록 한 건의 제품 이름·설명·제목에서 뽑은 낱말(붙여 쓴 인접 낱말 포함). */
function recordWords(record) {
  const parts = [record?.Title, record?.Description];
  for (const product of record?.Products ?? []) {
    parts.push(product?.Name, product?.Description, product?.Model);
  }
  const list = words(parts.join(' '));
  const set = new Set(list);
  // "PL 02" 도 "pl02", "EX D112 05" 도 "exd11205" (DESIGN §6.1 이웃 낱말 최대 4개)
  for (let i = 0; i < list.length; i++) {
    let joined = list[i];
    for (let n = 1; n < MAX_JOIN_WORDS && i + n < list.length; n++) {
      joined += list[i + n];
      set.add(joined);
    }
  }
  return set;
}

/** 출처 응답 한 건 → 카드 항목. 값은 전부 응답에서 그대로 복사 (없으면 null). */
export function toEvidence(record) {
  const product = record?.Products?.[0];
  return {
    recall_number: record?.RecallNumber ?? null,
    recall_date: record?.RecallDate ? String(record.RecallDate).slice(0, 10) : null,
    title: record?.Title ?? null,
    units: product?.NumberOfUnits || null,
    remedy: record?.Remedies?.[0]?.Name || record?.RemedyOptions?.[0]?.Option || null,
    hazard: record?.Hazards?.[0]?.Name || null,
    target: product?.Description || product?.Name || null, // 이 사례는 Description 이 빈 글 — 모델 이름이 Name 에 있다
    injury: record?.Injuries?.[0]?.Name || null,
    retailer: record?.Retailers?.[0]?.Name || null,
    url: record?.URL ?? null,
  };
}

function result(verdict, reasonCode, reason, evidence, context) {
  return {
    verdict,
    reason_code: reasonCode,
    reason,
    evidence: evidence.slice(0, MAX_EVIDENCE),
    source: SOURCE_ID,
    query_url: context.queryUrl ?? null,
    checked_at: context.checkedAt ?? null,
  };
}

/**
 * 판정. input = {brand, product, model, outOfScope?}, records = CPSC 응답 배열(실패면 null·비배열).
 * context = {checkedAt, queryUrl} — 시각·주소는 부른 쪽이 넣는다(순수 함수 유지).
 */
export function judge(input, records, context = {}) {
  const brand = String(input?.brand ?? '').trim();
  const product = String(input?.product ?? '').trim();
  const model = String(input?.model ?? '').trim();

  if (!brand && !product && !model) {
    return result('HOLD', 'NO_DATA', 'Nothing to look up: the input is empty.', [], context);
  }
  if (input?.outOfScope === true) {
    return result('HOLD', 'NO_DATA', 'This kind of product is not covered by the source (CPSC).', [], context);
  }
  if (!Array.isArray(records)) {
    return result('HOLD', 'NO_DATA', 'The source did not answer (error or timeout), so nothing can be said.', [], context);
  }

  const token = normalizeModel(model);
  if (!token) {
    const reason = records.length > 0
      ? 'The model name is missing or too short to tell records apart; the brand has recall records.'
      : 'The model name is missing or too short to check.';
    return result('HOLD', 'AMBIGUOUS_MODEL', reason, records.map(toEvidence), context);
  }

  const matches = records.filter((record) => recordWords(record).has(token));
  if (matches.length === 1) {
    return result('RECALL_FOUND', 'MODEL_IN_ONE_RECORD',
      'The model appears in exactly one CPSC recall record. Confirm on the official notice.',
      matches.map(toEvidence), context);
  }
  if (matches.length >= 2) {
    return result('HOLD', 'CONFLICT',
      'The model appears in more than one recall record, so one cannot be chosen.',
      matches.map(toEvidence), context);
  }
  if (!brand) {
    return result('HOLD', 'NO_DATA', 'The brand is missing, so a missing record means little.', [], context);
  }
  return result('NO_MATCH', 'NO_RECORD',
    `No matching recall record found in CPSC as of ${context.checkedAt ?? 'an unknown time'}`, [], context);
}

/** 조회 주소. 이름 칸은 브랜드 → 제품 → 모델 순으로 첫 번째 것을 쓴다 (헤더 없는 단순 GET). */
export function buildQueryUrl(input, base = CPSC_URL, field = 'ProductName') {
  const name = [input?.brand, input?.product, input?.model].map((v) => String(v ?? '').trim()).find(Boolean) ?? '';
  return `${base}?format=json&${field}=${encodeURIComponent(name.slice(0, MAX_FIELD_LENGTH))}`;
}

/** 조회 주소 목록: 브랜드(없으면 제품)의 상품 이름 조회 + 제목 조회 + 모델 조회. 리콜 기록의 제품 이름에 브랜드가 없는 경우(예: "G0815 … Planers")를 건지려고 모델로도 부른다 (M2-05 조정용 셋에서 발견). */
export function buildQueryUrls(input, base = CPSC_URL) {
  // 브랜드는 기록의 상품 이름(ProductName)에 없고 제목(RecallTitle)에만 있는 경우가 있다 (v2 놓침 24113, M4-12)
  const urls = [buildQueryUrl(input, base), buildQueryUrl(input, base, 'RecallTitle')];
  if (normalizeModel(input?.model)) {
    const byModel = buildQueryUrl({ model: input.model }, base);
    if (!urls.includes(byModel)) urls.push(byModel);
  }
  return urls;
}

/**
 * 조회 + 판정. 부수효과는 주입: fetchImpl(url, {signal}), now() → Date.
 * 주소마다 따로 부르고 리콜 번호로 합친다. 하나라도 시간 초과·HTTP 오류·JSON 아님이면 records=null 로 HOLD/NO_DATA.
 */
export async function checkRecall(input, { fetchImpl = globalThis.fetch, now = () => new Date(), timeoutMs = FETCH_TIMEOUT_MS } = {}) {
  const urls = buildQueryUrls(input);
  const queryUrl = urls[0];
  const checkedAt = now().toISOString();
  const context = { queryUrl, checkedAt };
  const empty = !String(input?.brand ?? '').trim() && !String(input?.product ?? '').trim() && !String(input?.model ?? '').trim();
  if (empty || input?.outOfScope === true) return judge(input, null, context); // 불러 볼 이유 없음
  const fetchOne = async (url) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, { signal: controller.signal });
      if (!response?.ok) return null;
      const body = await response.json();
      return Array.isArray(body) ? body : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };
  const lists = await Promise.all(urls.map(fetchOne));
  let records = null;
  if (lists.every(Array.isArray)) {
    const seen = new Set();
    records = lists.flat().filter((r) => {
      const key = r?.RecallNumber ?? JSON.stringify(r);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  const out = judge(input, records, context);
  return { ...out, query_urls: urls };
}
