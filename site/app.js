import { checkRecall } from './recall-core.js';
import { renderCard } from './card.js';

const form = document.getElementById('lookup');
const out = document.getElementById('result');
const button = document.getElementById('check');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const input = { brand: data.get('brand'), product: data.get('product'), model: data.get('model') };
  button.disabled = true;
  out.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Checking the CPSC recall list…', className: 'wait' }));
  try {
    const result = await checkRecall(input);
    out.replaceChildren(renderCard(document, result));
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
