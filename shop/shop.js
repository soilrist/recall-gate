import { PRODUCTS } from './products.js';
import { readGateUrl, askGate } from './gate.js';
import { maskOn, makeMasker, showNote } from './mask.js';

// 녹화용 이름 가림: ?mask=1 일 때만 (화면 글만 바꾼다 — 보내는 값은 그대로).
const masker = makeMasker();
const masking = maskOn();
if (masking) {
  for (const p of PRODUCTS) masker.add(p.brand, p.product, p.model);
  showNote();
}

const $ = (id) => document.getElementById(id);
const cart = [];
const el = (tag, text, attrs = {}) => Object.assign(document.createElement(tag), { textContent: text ?? '' }, attrs);

function drawProducts() {
  for (const p of PRODUCTS) {
    const add = el('button', 'Add to cart', { type: 'button' });
    add.dataset.id = p.id;
    add.addEventListener('click', () => { cart.push(p); drawCart(); });
    const li = el('li');
    li.append(el('span', `${p.name} — ${p.price}`), add);
    $('products').append(li);
  }
}

function drawCart() {
  $('cart').replaceChildren(...(cart.length ? cart.map((p) => el('li', p.name)) : [el('li', 'Your cart is empty.')]));
  $('checkout').disabled = cart.length === 0;
  $('pay').disabled = true;
  $('gate').replaceChildren();
}

function consentCard(item, gateUrl) {
  const card = el('div', '', { className: 'panel', id: 'consent' });
  card.append(
    el('h2', 'Check this item with Recall Gate?'),
    el('p', `Before you pay, this shop would like to send the product name to ${new URL(gateUrl).host} to look it up in the official US CPSC recall list.`),
    el('p', `Sent: brand "${item.brand}", product "${item.product}", model "${item.model || '(none)'}". Nothing else leaves this page.`),
  );
  const yes = el('button', 'Allow', { type: 'button', id: 'allow' });
  const no = el('button', 'Skip the check', { type: 'button', id: 'decline', className: 'ghost' });
  const row = el('div', '', { className: 'actions' });
  row.append(yes, no);
  card.append(row);
  return { card, yes, no };
}

function verdictPanel(result, item) {
  const kind = { RECALL_FOUND: 'recall', NO_MATCH: 'nomatch', HOLD: 'hold' }[result.verdict] ?? 'hold';
  const panel = el('div', '', { className: `panel ${kind}`, id: 'verdict' });
  panel.dataset.verdict = result.verdict;
  panel.append(el('p', result.verdict.replace('_', ' '), { className: 'verdict' }), el('p', result.reason));
  const first = (result.evidence ?? [])[0];
  if (first?.recall_number && first?.url) {
    // 근거 다섯 값(번호·날짜·대수·위험·조치)은 판정 결과(evidence)에서 그대로 — 없으면 "—".
    const box = el('dl', '', { className: 'evidence' });
    for (const [k, v] of [['Recall number', first.recall_number], ['Date', first.recall_date], ['Units', first.units], ['Hazard', first.hazard], ['Remedy', first.remedy]]) {
      box.append(el('dt', k), el('dd', v || '—'));
    }
    const link = el('a', `Official notice (CPSC ${first.recall_number})`, { href: first.url, target: '_blank', rel: 'noopener noreferrer' });
    const para = el('p');
    para.append(link);
    panel.append(box, para);
  }
  panel.append(el('p', 'This is a lookup, not a safety certification. Confirm on the official notice.', { className: 'note' }));
  return panel;
}

async function checkout() {
  const item = cart[cart.length - 1];
  $('checkout').disabled = true;
  $('pay').disabled = true;
  const gateUrl = await readGateUrl();
  const { card, yes, no } = consentCard(item, gateUrl);
  $('gate').replaceChildren(card);
  yes.focus();
  const allowed = await new Promise((resolve) => {
    yes.addEventListener('click', () => resolve(true), { once: true });
    no.addEventListener('click', () => resolve(false), { once: true });
  });
  if (!allowed) {
    $('gate').replaceChildren(el('p', 'Check skipped. You can still pay at your own risk.', { className: 'note' }));
    $('pay').disabled = false;
    return;
  }
  $('gate').replaceChildren(el('p', 'Checking the official recall list…', { className: 'note' }));
  let result;
  try {
    result = await askGate(item, gateUrl);
  } catch (error) {
    result = { verdict: 'HOLD', reason: 'Recall Gate could not be reached, so the check is on hold.', evidence: [] };
  }
  if (masking) masker.addFromResult(result);
  const panel = verdictPanel(result, item);
  $('gate').replaceChildren(panel);
  if (result.verdict === 'NO_MATCH') { $('pay').disabled = false; return; }
  // 리콜 또는 보류: 결제 잠금 + 사람이 고른다.
  const proceed = el('button', 'Proceed anyway', { type: 'button', id: 'proceed', className: 'ghost' });
  const cancel = el('button', 'Cancel order', { type: 'button', id: 'cancel' });
  const row = el('div', '', { className: 'actions' });
  row.append(cancel, proceed);
  panel.append(row);
  proceed.addEventListener('click', () => { $('pay').disabled = false; row.replaceChildren(el('p', 'You chose to proceed. Payment is unlocked.', { className: 'note' })); });
  cancel.addEventListener('click', () => { cart.length = 0; drawCart(); $('gate').replaceChildren(el('p', 'Order cancelled.', { className: 'note' })); });
}

$('checkout').addEventListener('click', checkout);
$('pay').addEventListener('click', () => { $('paid').hidden = false; $('paid').textContent = 'Demo only: nothing was paid.'; $('pay').disabled = true; });
drawProducts();

if (masking) masker.watch(document.body);
