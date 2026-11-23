// integrate.html — the example links.json is built from data/integrate-links.json, so the shop test can use exactly what the page shows.
const get = async (p) => (await fetch(p)).json();
const el = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
const table = (box, head, rows) => {
  const h = document.createElement('tr'); for (const c of head) h.append(el('th', c)); box.append(h);
  for (const r of rows) { const tr = document.createElement('tr'); for (const c of r) tr.append(el('td', c)); box.append(tr); }
};

const doc = await get('data/integrate.json');
const callUrl = `${location.origin}/${doc.network}`;
document.getElementById('call-url').textContent = callUrl;

const links = { version: doc.links_version, networks: { [doc.example_network]: { [doc.network]: callUrl } } };
document.getElementById('links-example').textContent = JSON.stringify(links, null, 2);

document.getElementById('call-code').textContent = doc.call_code.join('\n').replaceAll('{ORIGIN}', location.origin);
table(document.getElementById('fields'), ['Field', 'Meaning'], doc.fields);
table(document.getElementById('verdicts'), ['Verdict', 'Meaning', 'What to do'], doc.verdicts);
