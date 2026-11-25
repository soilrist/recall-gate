# Recall Gate — video script (총 105초, 상한 110초 — 대회 상한은 2분 미만)

본인 목소리로 직접 읽는다 (AI 음성 금지 — 판정.md). 음악·남의 로고 없음. 화면은 브라우저 실행 화면만. 장면 제목의 `(Ns)` 가 초, `Say:` 가 읽을 영어, `뜻:` 이 한국어 뜻.
주소·키가 공개된 뒤에 찍는다. 화면에 키·이메일이 보이면 안 된다.

## Scene 1 (10s) — The problem
- Screen: Recall Gate 첫 화면 (제목과 검색칸).
- Say: Shop agents often decide from memory. Is this used bike on a recall list? An agent should not guess. Recall Gate checks an official list first.
- 뜻: 가게 에이전트는 기억으로 판단하기 쉽다. 이 중고 자전거가 리콜 목록에 있나? 추측하면 안 되고, Recall Gate 가 공식 목록을 먼저 확인한다.

## Scene 2 (20s) — Lookup
- Screen: 주소창 끝에 `?mask=1` 을 붙인 조회 쪽(위에 "Names hidden for this recording" 한 줄). 검색칸에 사례 브랜드 대신 가려진 값이 들어간 채 판정 카드(RECALL_FOUND, 리콜 26067, 833,000대, 안전 고지 링크). 화면에 브랜드·상품 이름이 보이면 다시 찍는다.
- Say: I look up an exercise bike. The card says RECALL FOUND. Recall number 26067, about 833,000 units, the seat post can break. The verdict comes from code, not from the model. Every number is from the CPSC record, with a link to the notice.
- 뜻: 운동용 자전거를 조회한다. 카드가 리콜 발견, 번호 26067, 약 83만 대, 안장 기둥이 부러질 수 있다고 보여 준다. 판정은 모델이 아니라 코드가 한다. 숫자는 전부 CPSC 기록에서 오고 공지 링크가 있다. (브랜드 이름은 말하지도 보이지도 않는다 — 대회 규칙: 남의 상표 금지)

## Scene 3 (25s) — A shop calls it
- Screen: 주소 끝에 `?mask=1` 을 붙인 데모 가게(`shop/index.html?mask=1`) → 결제 누르기 → 동의 창 → 결제가 멈추고 판정 카드가 뜸.
- Say: Now a different website, a demo shop. At checkout its agent reads our link and asks me for consent. Our network runs in my browser, with the shop's own key. Our site never sees that key. The checkout stops, and the card appears.
- 뜻: 이제 다른 사이트인 데모 가게. 결제할 때 가게 에이전트가 우리 링크를 읽고 내 동의를 묻는다. 우리 네트워크는 내 브라우저에서 가게 자신의 키로 돈다. 우리 사이트는 그 키를 못 본다. 결제가 멈추고 카드가 뜬다.

## Scene 4 (20s) — Three verdicts and HOLD
- Screen: 같은 `?mask=1` 가게 쪽에서 NO_MATCH 카드(회색, "not a safety certification" 문구) → HOLD 카드(호박색, 모델명 없음 또는 둘 이상 일치) → "Proceed anyway / Cancel order" 버튼.
- Say: There are three answers. Recall found. No match, which is not a safety certificate. And HOLD, when the name is missing, matches two records, or the source is down. Then a person decides: proceed anyway, or cancel.
- 뜻: 답은 셋. 리콜 발견. 일치 없음(안전 보증 아님). 그리고 보류 — 이름이 없거나 기록 둘에 맞거나 출처가 먹통일 때. 그땐 사람이 계속할지 취소할지 정한다.

## Scene 5 (20s) — Measured, honestly
- Screen: 측정표(`eval.html?mask=1`): v1 23개(리콜 9/10, 보류 2/3), v2 46개(리콜 19/20, 보류 6/6), v3 46개(리콜 20/20, 무리콜 20/20, 보류 6/6).
- Say: We measured three times, each on a new sealed set. First, 23 items: nine of ten recalls found. Then 46 items: nineteen of twenty. The miss had a clear cause, so we fixed it. The third set of 46 found twenty of twenty. These are small samples, not a guarantee.
- 뜻: 새로 봉인한 셋으로 세 번 쟀다. 첫째 23개: 리콜 10개 중 9개. 둘째 46개: 20개 중 19개. 놓친 원인이 분명해서 고쳤다. 셋째 46개: 20개 중 20개. 작은 표본이라 보증은 아니다.

## Scene 6 (10s) — Call it
- Screen: `links.json` 의 recall_gate 한 줄 + 공개 주소.
- Say: Any agentic site can add this link and get a verdict with evidence. It follows the Cognizant Agentic Web spec. Thank you.
- 뜻: 어떤 에이전트 사이트든 이 링크를 넣으면 근거 있는 판정을 받는다. Cognizant Agentic Web 스펙을 따른다. 고맙다.
