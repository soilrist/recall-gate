// Recall Gate 의 site action 두 개. 판정 규칙은 recall-core.js 에만 있다 — 여기서는 감싸기만 한다.
// 둘 다 읽기 전용(effect: read)이라 확인 창 없이 모델 도구 website_check_recall · website_get_recall 이 된다.
import { checkRecall, toEvidence, CPSC_URL, FETCH_TIMEOUT_MS } from './recall-core.js';

const FIELD = { type: 'string', maxLength: 80 };

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.checkRecallAction());
    actions.register(SiteActions.getRecallAction());
  }

  static checkRecallAction() {
    return {
      name: 'check_recall',
      description: 'Look up a product in the official CPSC recall list and return a verdict decided by code: RECALL_FOUND, NO_MATCH or HOLD, with the recall number and link. Leave a field empty if the shopper did not give it. Never changes anything.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          brand: { ...FIELD, description: 'Brand as written by the shopper, or empty.' },
          product: { ...FIELD, description: 'Product name as written, or empty.' },
          model: { ...FIELD, description: 'Model name or number as written, or empty. Do not guess one.' },
        },
      },
      timeoutMs: 20000,
      execute: (args) => checkRecall({ brand: args.brand ?? '', product: args.product ?? '', model: args.model ?? '' }),
    };
  }

  static getRecallAction() {
    return {
      name: 'get_recall',
      description: 'Read one official CPSC recall record by its recall number (for example 26067). Returns the record fields copied from CPSC, or found false.',
      effect: 'read',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['recall_number'],
        properties: {
          recall_number: { type: 'string', minLength: 1, maxLength: 12, description: 'CPSC recall number, digits only, e.g. 26067.' },
        },
      },
      timeoutMs: 20000,
      execute: (args) => SiteActions.getRecall(args),
    };
  }

  static async getRecall(args, { fetchImpl = globalThis.fetch, timeoutMs = FETCH_TIMEOUT_MS } = {}) {
    const number = String(args.recall_number ?? '').trim();
    if (!/^\d{1,12}$/.test(number)) return { ok: false, found: false, reason: 'The recall number must be digits only.' };
    const url = `${CPSC_URL}?format=json&RecallNumber=${encodeURIComponent(number)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, { signal: controller.signal });
      if (!response?.ok) return { ok: false, found: false, reason: 'The CPSC source did not answer.', query_url: url };
      const body = await response.json();
      if (!Array.isArray(body)) return { ok: false, found: false, reason: 'The CPSC source sent an unexpected answer.', query_url: url };
      const record = body.find((r) => String(r?.RecallNumber) === number);
      return record ? { ok: true, found: true, evidence: toEvidence(record), query_url: url } : { ok: true, found: false, query_url: url };
    } catch {
      return { ok: false, found: false, reason: 'The CPSC source did not answer in time.', query_url: url };
    } finally {
      clearTimeout(timer);
    }
  }
}

export { SiteActions };
export const registerActions = SiteActions.registerActions;
