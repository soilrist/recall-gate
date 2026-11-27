# Recall Gate

Recall Gate is a public agent network that any agentic shop can call before checkout. It looks up official US CPSC recall records and returns a verdict decided by code, with the recall number and source link. When it cannot tell, it says **HOLD** instead of guessing.

It is a static website: plain HTML and ES modules, no build step, no server, no database. Built for the [Cognizant Open Agentic Web](https://cognizant-agenticweb.devpost.com/) contest.

- **Spec followed:** [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web), commit `e4a8727d5c6807233b8976f28494bbdac7bc1c6e` (MVP Profile 0.2). The runtime in `site/runtime/` is an unmodified copy from that commit (Apache-2.0, see `site/runtime/SOURCE.txt`).
- **Demo address:** https://recall-gate.soilrist.workers.dev (demo shop on a second origin: https://recall-gate-shop.soilrist.workers.dev).

## Why

An agent that helps someone buy a used bike should not answer "is this recalled?" from memory. Recall Gate keeps that decision outside the LLM:

1. **Code decides.** A pure function, `judge()` in `site/recall-core.js`, picks the verdict from the CPSC records. The LLM only helps with finding words and with an optional plain-language summary.
2. **No evidence, no number.** The result card shows a number, date or remedy only when the record has a recall number and a source URL. A summary that contains a number that is not on the card is hidden.
3. **Unsure means HOLD, and a person decides.** `NO_MATCH` never means "safe". It means no matching record was found at the time shown.

## Verdicts

| Verdict | Meaning |
|---|---|
| `RECALL_FOUND` | The model name appears in exactly one official recall record. The card shows recall number, date, units, remedy and a link to the notice. |
| `NO_MATCH` | CPSC answered normally, brand and model were given, and no record matches. Not a safety certification. |
| `HOLD` | Reason is `AMBIGUOUS_MODEL` (no usable model name), `CONFLICT` (the model matches two or more records) or `NO_DATA` (source down, timed out, or empty input). Ask a person. |

## Use it from your own agentic site (three lines)

Recall Gate exports one network, `recall_gate`. The call address is the site address plus `/recall_gate`. Put this in your `links.json`, under the name of your own network:

```json
{
  "version": 1,
  "networks": {
    "your_network": {
      "recall_gate": "https://recall-gate.soilrist.workers.dev/recall_gate"
    }
  }
}
```

Ask your user first. Nothing should be sent to Recall Gate before they agree. When your agent calls it, your page runs our network in your visitor's browser, with your router and your key. Our site never sees your key.

To run the verdict code itself in your page, register it as a local site action (this is the approach we chose, because a coded tool in the caller's browser has no network access and a peer's site action runs on the peer's origin):

```js
const core = await import('https://recall-gate.soilrist.workers.dev/recall-core.js');
const result = await core.checkRecall({ brand, product, model });
// result: { verdict, reason_code, reason, evidence[], source, query_url, checked_at }
```

The full guide is the page `site/integrate.html`. The demo shop in `shop/` does exactly this: Checkout asks for consent, calls Recall Gate, locks the pay button, and lets the person choose "Proceed anyway" or "Cancel order".

## Measured accuracy

Numbers are measured, not promised. The scoring rubric and the test items are sealed with a hash (`eval/SEAL.txt`) before the one test run, and `eval/run.mjs` stops if the hash differs.

v1, 23 test items (real CPSC queries, 2026-11-24, `site/data/eval.json`):

| | Result |
|---|---|
| Recalled products (10) | 9 found, **1 missed** (`test-recall-09`), 0 wrong |
| Products with no recall (10) | 10 correct, 0 false alarms |
| Should-be-HOLD inputs (3) | 2 held, **1 not held** (`test-hold-23`) |

The target was zero missed recalls and all HOLD cases held, so we did not meet it. Two causes were fixed afterwards (`docs/DESIGN.md` §6.3): the matcher now joins up to four neighbouring words, and the runner simulates a source outage.

v2, 46 new items (2026-11-25, `site/data/eval2.json`, sealed in `eval/SEAL2.txt`):

| | Result |
|---|---|
| Recalled products (20) | 19 found, **1 missed** (`test2-recall-20`), 0 wrong |
| Products with no recall (20) | 20 correct, 0 false alarms |
| Should-be-HOLD inputs (6) | 6 held, 0 not held |

The v2 miss (recall 24113): the record's product name has no brand (the brand is only in its title), so the brand search did not return it. We did not fix it while the set was open.

v3, 46 new items (2026-11-25, `site/data/eval3.json`, sealed in `eval/SEAL3.txt`, after adding a search by recall title in M4-12):

| | Result |
|---|---|
| Recalled products (20) | 20 found, 0 missed, 0 wrong |
| Products with no recall (20) | 20 correct, 0 false alarms |
| Should-be-HOLD inputs (6) | 6 held, 0 not held |

For each run the rule was fixed before the set was sealed and measured; we changed it only between runs. The comparison with an LLM alone is not done yet.

The same numbers are shown on `site/eval.html`.

## Limits

- One source only: US CPSC consumer-product recalls. Cars, food and drugs are out of scope.
- Matching is by model words found in the record text. A model that the record writes in a very different way can be missed (see above).
- It is a lookup, not a safety certification. Confirm on the official notice.
- Optional chat needs your own LLM API key (bring-your-own-key, kept only in your browser's localStorage). Without a key the lookup form still works.

## Data source and terms

- Recall data: [CPSC Recalls API](https://www.cpsc.gov/Recalls/CPSC-Recalls-Application-Program-Interface-API-Information), called from the visitor's browser (`https://www.saferproducts.gov/RestWebServices/Recall`). No key is needed. The page says the data is publicly available and open to software developers. We did not find any reuse, attribution or warranty terms on that page, so we apply our own conservative rules: always show the source link and the time of the lookup, and never imply that CPSC endorses this site.
- Runtime: copied unchanged from the spec repository (Apache-2.0).
- No images, logos, music, fonts or tracking scripts are used.

## Run it locally

Needs Node 22 or newer and Python 3. No `npm install` is needed to run the site or the unit tests.

```sh
npm test                      # unit tests, exit code 0 means pass
bash scripts/serve.sh         # site on http://127.0.0.1:8081, demo shop on http://127.0.0.1:8082 (Ctrl+C to stop)
node scripts/try.mjs "Peloton" "Bike+" "PL02"   # one real lookup, prints RECALL_FOUND for recall 26067
node scripts/check_spec.mjs   # the seven interoperability checks of spec section 6, last line: SPEC OK 7/7
```

Use `127.0.0.1`, not `localhost`: the site and the shop must be two different origins.

Notes:

- Use `npm test` (41 pass, 0 fail). `node --test tests/` fails on Node 23.
- If ports 8081 or 8082 are in use, the server does not start. Stop the other program first.
- Browser tests (`tests/*.browser.mjs`) need Playwright: run `npm install` once, then for example `node tests/keyleak.browser.mjs` (last line `KEYLEAK OK`). `node tests/shop.browser.mjs` runs the shop flow (last line `SHOP OK`). These tests start their own servers on 8081 and 8082, so stop `scripts/serve.sh` before running them.
- `bash scripts/fresh_check.sh` takes only the committed files into a new folder and runs everything from scratch. Its last line is `FRESH passed N failed M`.
- Evaluation: `node eval/run.mjs --set dev` (tuning set). The test set is sealed, see above.
- Do not edit `site/runtime/`. It is a copy of the spec repository.

## Layout

| Folder | What |
|---|---|
| `site/` | The public site: lookup page, `integrate.html`, `eval.html`, network JSON, manifests, `recall-core.js`, `runtime/` |
| `shop/` | Demo shop on a second origin that calls Recall Gate at checkout |
| `tests/` | Unit tests and browser tests |
| `eval/` | Answer sets, rubric, seal, scoring scripts |
| `scripts/` | Local server, spec checks, fresh-copy check |
| `docs/` | Design notes, measurements, source checks |

## License

MIT (see `LICENSE`). The runtime in `site/runtime/` keeps its own Apache-2.0 license.
