# Recall Gate — Devpost description

**Tagline:** A public agent network any agentic shop can call before checkout. It looks up official US CPSC recall records and returns a verdict decided by code, with the recall number and source link. When it cannot tell, it says HOLD.

**Spec followed:** `cognizant-ai-labs/agentic-web`, commit `e4a8727d5c6807233b8976f28494bbdac7bc1c6e` (MVP Profile 0.2). The runtime in `site/runtime/` is an unmodified copy from that commit.

**Demo address:** https://recall-gate.soilrist.workers.dev
**Code:** <REPOSITORY URL — filled in by the submitter>

## What it does

Someone is about to buy a used Peloton Bike+ and the shop's agent is about to check out. Recall Gate answers one question for that agent: *is this exact model on an official recall list?*

- `RECALL_FOUND` — the model name appears in exactly one CPSC recall record. The card shows recall number, date, units, remedy and a link to the notice.
- `NO_MATCH` — CPSC answered normally and nothing matches. This is not a safety certification, and the card says so.
- `HOLD` — no usable model name, a model that matches two or more records, or no data. A person decides.

The worked case is recall 26067: Peloton Original Series Bike+ (model PL02), recalled 2025-11-06, about 833,000 units, seat post can break. The verdict card shows exactly these values from the CPSC record.

## Technical implementation

- **Spec-conformant static site.** Plain HTML and ES modules, no build step, no server, no database. It exports one network, `recall_gate`, with the agent manifest, network JSON and `links.json` the spec asks for. A script (`scripts/check_spec.mjs`) runs seven interoperability checks of the spec and ends with `SPEC OK 7/7`.
- **Code decides, the LLM does not.** `judge()` in `site/recall-core.js` is a pure function over CPSC records. The LLM only helps pick search words and writes an optional plain-language summary. A summary containing a number that is not on the card is hidden.
- **Called from another origin.** The demo shop runs on a second origin. At checkout its agent reads our `recall_gate` link, asks the person for consent, and our network runs in the visitor's browser with the shop's own router and key. Our site never sees that key; a browser test checks that no key leaves the page (`KEYLEAK OK`).
- **Real data.** Live queries to the CPSC Recalls API from the visitor's browser. No key is needed for the plain lookup.
- **Tests.** Unit tests (`npm test`, 41 pass, 0 fail), browser tests for the card, the shop flow and the key-leak check, and a from-scratch check on a fresh copy of the committed files (`FRESH passed 6 failed 0`).

## Measured accuracy (three sealed test sets, real CPSC queries)

Each set was sealed with a hash before its single run, and the runner stops if the hash differs. For every run the rule was fixed before the set was sealed and measured; we changed it only between runs, after looking at the misses.

**v1: 23 items, 2026-11-24**

| | Result |
|---|---|
| Recalled products (10) | 9 found, 1 missed, 0 wrong |
| Products with no recall (10) | 10 correct, 0 false alarms |
| Should-be-HOLD inputs (3) | 2 held, 1 not held |

We did not meet our target (zero missed recalls, every HOLD case held). We then fixed two causes: the matcher now joins up to four neighbouring words, so a model name like `EX-D112-05` is found, and the evaluation runner now simulates a source outage.

**v2: 46 new items, 2026-11-25** (none shares a model with v1; half of the no-recall items are other models of the same brand)

| | Result |
|---|---|
| Recalled products (20) | 19 found, 1 missed, 0 wrong |
| Products with no recall (20) | 20 correct, 0 false alarms |
| Should-be-HOLD inputs (6) | 6 held, 0 not held |

One recall was missed (recall 24113). We found the cause afterwards: the search by brand did not bring the record back, because the record's product name has no brand and the brand appears only in its title. We did not fix it while that set was open.

**v3: 46 new items, 2026-11-25** (after adding a search by recall title; the judging rule itself is unchanged; the set includes 4 records whose product name has no brand)

| | Result |
|---|---|
| Recalled products (20) | 20 found, 0 missed, 0 wrong |
| Products with no recall (20) | 20 correct, 0 false alarms |
| Should-be-HOLD inputs (6) | 6 held, 0 not held |

Each run is one set measured once, so these are small samples, not a guarantee. The comparison against an LLM alone is not done yet, so we make no claim about it.

## Design

A calm, government-notice style page: dark navy text on white, one verdict color each for recall (red), no match (gray) and hold (amber). The verdict is never shown by color alone: each has its own word and icon shape. System fonts only, no images, logos, music or tracking scripts. No horizontal scroll at 360 px width, and the lookup works with the keyboard alone.

## Potential impact

A shop agent should not answer "is this recalled?" from memory. Recall Gate is a reusable part: any agentic site adds three lines to its `links.json` and gets a decision with evidence and a source link. The same pattern fits other "check before you act" lookups, but we only built and measured this one source (US CPSC consumer products; not cars, food or drugs).

## What is different

- It checks consumer products as a whole, on the spot, instead of a fixed list of items.
- When it does not know, it returns one of three HOLD reasons as a decision, not an error or a guess.
- The payment lock is released only by a person.
- The sealed test is run once per round, and the numbers above are all of the rounds.
- Seven of seven spec checks pass, and a browser test shows that no key leaves the page.

## Quality of the idea

Most agent demos make the model more confident. This one makes the model less free: the verdict, the numbers and the evidence come from code and an official record, and uncertainty becomes an explicit HOLD that hands the decision to a person (the demo shop offers "Proceed anyway" or "Cancel order").

## Limits (stated plainly)

- One source only; matching is by model words in the record text, so a record that writes the model very differently can be missed (see the v1 and v2 misses above). v3 had no miss, but it is only 20 recalled items.
- A lookup now makes up to three CPSC queries; if any one fails the verdict is HOLD, never "no recall".
- It is a lookup, not a safety certification; confirm on the official notice.
- The optional chat needs the visitor's own LLM key, kept only in that browser.
- CPSC's page lists no reuse or attribution terms, so we always show the source link and lookup time and never imply CPSC endorses this site.
