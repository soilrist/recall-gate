import { checkRecall } from './recall-core.js';
import { renderCard } from './card.js';
import { maskOn, makeMasker, showNote, MASK } from './mask.js';

// 녹화용 이름 가림: ?mask=1 일 때만. 입력칸에는 가린 글자만 남기고 진짜 값은 여기에 쥔다.
const masking = maskOn();
const masker = makeMasker();
const real = {};
const FIELDS = ['brand', 'product', 'model'];
if (masking) {
  showNote();
  const hints = { brand: 'e.g. the name on the label', product: 'e.g. what the product is', model: 'e.g. the code on the label' };
  for (const f of FIELDS) document.getElementById(f).placeholder = hints[f];
}

const form = document.getElementById('lookup');
const out = document.getElementById('result');
const button = document.getElementById('check');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const input = {};
  for (const f of FIELDS) {
    const v = data.get(f);
    input[f] = masking && v === MASK && real[f] !== undefined ? real[f] : v;
  }
  if (masking) {
    for (const f of FIELDS) {
      real[f] = input[f];
      masker.add(input[f]);
      document.getElementById(f).value = input[f] ? MASK : '';
    }
    masker.tree(document.body);
  }
  button.disabled = true;
  out.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Checking the CPSC recall list…', className: 'wait' }));
  try {
    const result = await checkRecall(input);
    if (masking) masker.addFromResult(result);
    out.replaceChildren(renderCard(document, result));
    if (masking) masker.tree(out);
  } catch (error) {
    const msg = Object.assign(document.createElement('p'), { textContent: 'The check could not finish, so nothing is confirmed. Try again, or search the CPSC recall list yourself before you pay.', className: 'error' });
    msg.setAttribute('role', 'alert');
    out.replaceChildren(msg);
    console.warn('lookup failed:', error);
  } finally {
    button.disabled = false;
  }
});

// "For agentic sites": 이 쪽 주소 + /recall_gate 를 복사 칸에 채운다 (DESIGN §8).
const callUrl = document.getElementById('call-url');
const copy = document.getElementById('copy-url');
if (callUrl && copy) {
  callUrl.value = `${location.origin}/recall_gate`;
  copy.addEventListener('click', async () => {
    callUrl.select();
    try { await navigator.clipboard.writeText(callUrl.value); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Press Ctrl/Cmd+C to copy'; }
  });
}

if (masking) masker.watch(document.body);
