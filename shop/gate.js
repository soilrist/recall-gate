// 결제 전 확인. 사람이 동의하기 전에는 Recall Gate 출처로 아무 요청도 보내지 않는다.
// 동의한 뒤에만: 그쪽 매니페스트를 열어 recall_gate 를 내놓는지 보고, 판정 모듈(recall-core.js)을 불러 이 브라우저에서 돌린다 (DESIGN §4.5 2안).
export const ALLOWED_PEER_ORIGIN = 'http://127.0.0.1:8081';
export const PUBLIC_PEER_ORIGIN = 'https://recall-gate.soilrist.workers.dev';
export const ALLOWED_PEER_ORIGINS = [ALLOWED_PEER_ORIGIN, PUBLIC_PEER_ORIGIN];
const isLocalHost = (host) => host === '127.0.0.1' || host === 'localhost';

/** links.json 에서 recall_gate 주소를 읽는다 (우리 출처 파일 — 동의 전에 읽어도 된다). */
export async function readGateUrl(fetchImpl = globalThis.fetch, loc = globalThis.location) {
  const doc = await (await fetchImpl('links.json', { cache: 'no-store' })).json();
  const links = doc?.networks?.shop_assistant ?? {};
  // 로컬(127.0.0.1)에서 열었으면 로컬 Recall Gate, 공개 주소에서 열었으면 공개 Recall Gate.
  const local = !loc?.hostname || isLocalHost(loc.hostname);
  return (local ? links.recall_gate : links.recall_gate_public ?? links.recall_gate) ?? null;
}

/** 주소 → 출처. 매니페스트가 허용한 피어가 아니면 막는다. */
export function peerOrigin(url, allowed = ALLOWED_PEER_ORIGINS) {
  const origin = new URL(url).origin;
  if (!allowed.includes(origin)) throw new Error(`${origin} is not an allowed peer`);
  return origin;
}

/** 동의 뒤 호출: 매니페스트 확인 → 판정 모듈 불러오기 → 조회. 판정은 코드가 정한 값 그대로. */
export async function askGate(item, gateUrl, { fetchImpl = globalThis.fetch, loadModule = (u) => import(u) } = {}) {
  const origin = peerOrigin(gateUrl);
  const name = new URL(gateUrl).pathname.split('/').filter(Boolean).pop();
  const manifest = await (await fetchImpl(`${origin}/agent-manifest.json`, { cache: 'no-store' })).json();
  const exported = (manifest.linking?.exports ?? []).some((e) => e.url === name || e.network === name);
  if (!exported) throw new Error(`${origin} does not export ${name}`);
  const core = await loadModule(`${origin}/recall-core.js`);
  return core.checkRecall({ brand: item.brand, product: item.product, model: item.model });
}
