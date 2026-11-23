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
  } finally {
    button.disabled = false;
  }
});
