# Recall Gate — 설계서

> **이 문서가 "진짜 답".** 루프는 여기 적힌 것만 만든다. 안 적힌 건 🟡 `확인`(작은 것) 또는 🔴 `질문`(방향).
> 루프는 통째로 읽지 않고 `grep "### 4.2"` 처럼 **절 번호로 범위만** 읽는다 → 절 번호를 바꾸지 말 것.
> **영어로 만드는 것:** 사이트 글·코드·주석·README·`제출본/` 의 제출 글·영상 대본. **한국어:** 이 문서·ROADMAP·STATUS·`제출본/SUBMIT.md`.
> 숫자는 §6 에만 값+근거로 둔다. 다른 절은 §6 을 가리킨다.

- 버전: 0.1 · 최종 수정: 2026-11-23
- 업무량 한 줄(직접 센 값): 미국 CPSC 리콜 공개 API 가 돌려준 리콜 건수 — 2024년 305건, 2025년 420건, 2026년 1/1~11/19 530건. 명령: `curl -s "https://www.saferproducts.gov/RestWebServices/Recall?format=json&RecallDateStart=2025-01-01&RecallDateEnd=2025-12-31"` 의 배열 길이(2026-11-23 확인). 사람이 결제 전에 이걸 일일이 찾아보지 않는다 → 에이전트가 대신 물어볼 한 곳이 필요하다.

---

## 1. 한눈에

- 이름: **Recall Gate** (네트워크 이름 `recall_gate`)
- 한 줄 소개: 상품 이름·모델명을 주면 공식 리콜 기록을 찾아 "리콜 있음 / 일치 기록 없음 / 판정 보류" 를 근거 번호·링크와 함께 돌려주는, 다른 agentic 사이트가 결제 직전에 URL 로 불러 쓰는 공용 부품.
- 영어 한 줄: *Recall Gate is a public agent network any agentic shop can call before checkout: it looks up official recall records and returns a code-decided verdict with the recall number and source link — or says "on hold" when it cannot tell.*
- 종류/플랫폼/조작: 정적 웹사이트(서버 없음), 데스크톱·모바일 브라우저, 글자 입력 + 버튼.
- 대회: Cognizant Open Agentic Web (https://cognizant-agenticweb.devpost.com/). 마감 **2027-01-12(화) 01:00 한국시간**.
- 따르는 스펙: `cognizant-ai-labs/agentic-web` 의 `docs/worldwide_agentic_web_mvp_spec.md`, **제출 시작 시점 커밋 `e4a8727d5c6807233b8976f28494bbdac7bc1c6e`** (2026-11-12T03:57:53Z, MVP Profile 0.2). 그 뒤 main 은 Profile 0.3(11-18)으로 올라갔고 스펙 글 차이는 링크·오타 5줄뿐(2026-11-23 비교). 런타임·템플릿도 이 커밋 것을 쓴다.
- 누가 쓰나: ① 다른 agentic 쇼핑·중고거래 사이트의 에이전트(주 사용자 — URL 로 호출) ② 사이트에 직접 들어온 사람(중고로 사기 전에 확인).
- 다르게 할 점: 리콜 여부를 LLM 이 말로 정하지 않는다. **판정은 코드 규칙**, LLM 은 찾을 말 고르기와 쉬운 요약만. 모르면 "보류".
- 심사위원이 2분 안에 볼 것: (1) 키 없이 바로 되는 조회 칸에서 실제 리콜 한 건의 판정 카드 (2) 다른 출처의 데모 가게가 결제 직전에 우리 네트워크를 불러 결제를 멈추는 장면 (3) 보류 3종 (4) 측정표.

## 2. 핵심 가치 3개

1. **불러 쓰는 부품** — 사람용 챗봇이 아니라 에이전트가 에이전트를 부르는 web 의 한 칸. 공개 JSON 만으로 누구나 붙일 수 있다.
2. **근거 없으면 숫자 없음** — 화면의 모든 숫자·날짜·조치는 출처 응답의 리콜 번호·URL 이 있을 때만 나온다.
3. **모르면 보류, 확정은 사람** — 애매하면 "판정 보류" 와 이유를 내고, 결제를 계속할지는 사람이 버튼으로 정한다.

## 3. 사용 흐름

### 3.1 사람이 직접 (키 없음)
조회 칸에 브랜드·상품·모델명 입력 → `Check` → 판정 카드(판정·이유·리콜 번호·날짜·대수·조치·원문 링크·조회 시각·조회 주소). LLM 을 안 쓴다.

### 3.2 사람이 에이전트와 (BYOK)
설정 화면에서 라우터·모델·키 입력(§4.4) → 채팅에 자유 글("I'm buying a used Peloton Bike+ PL02") → front agent 가 `recall_finder` 에 위임 → site action `check_recall` 호출 → **판정 카드는 action 결과로 화면이 직접 그린다** → LLM 은 그 아래에 쉬운 말 요약만 붙인다.

### 3.3 다른 사이트가 부름 (핵심)
데모 가게(다른 출처) 장바구니 → `Checkout` 직전 가게 에이전트가 `links.json` 의 `recall_gate` 를 부른다 → 동의 카드(어느 출처를 읽는지) → 승인 → 우리 네트워크가 **가게 방문자의 브라우저에서** 가게의 라우터·키로 돈다 → 판정이 tool result 로 돌아간다 → 가게 화면이 결제 버튼을 잠그고 "Proceed anyway / Cancel order" 를 사람에게 묻는다.

### 3.4 우리가 다른 사이트를 부름
`links.json` 에 등재 사이트 하나를 넣고, 동의 카드 뒤에 호출한다. 후보와 확정 방법은 §5.5.

## 4. 시스템

### 4.1 에이전트 네트워크 (공개 `.json`)
- 무엇: `site/recall_gate.network.json` — 에이전트 3개. `gate_frontman`(front, 입력 받고 위임·답 정리) → `recall_finder`(자유 글에서 브랜드·상품·모델 뽑아 `check_recall` 호출) · `plain_summarizer`(action 결과를 쉬운 영어 3문장으로, 숫자는 결과에 있는 것만 복사).
- 규칙: 데이터만(코드·키·개인정보 없음). 프롬프트에 "판정을 바꾸지 마라, 결과에 없는 숫자를 쓰지 마라, verdict 가 HOLD 면 HOLD 라고 말하라".
- 같이 내는 파일: `site/agent-manifest.json`(networks·front_man·hocon 경로·llm_router·peer_policy·linking exports·actions), `site/links.json`, `site/.well-known/nsdeploy.json`. 형식은 시작 커밋의 `skills/agentify-website/templates/` 를 따른다.
- 예외: 네트워크 JSON 이 검증에 걸리면 런타임이 실행을 거부하고 화면에 오류를 보인다(런타임 기본 동작 — 끄지 않는다).

### 4.2 판정 규칙 (코드, LLM 밖)
- 무엇: `site/recall-core.js` 의 순수 함수 `judge(input, records)` 와 `checkRecall(input)`(조회+판정). site action `check_recall` 이 이것만 부른다. 읽기 전용(effect: read).
- 입력: `{brand, product, model}`(글자). 출력: `{verdict, reason_code, reason, evidence[], source, query_url, checked_at}`. `evidence[]` 항목: `{recall_number, recall_date, title, units, remedy, hazard, url}` — 전부 출처 응답에서 그대로 복사.
- 판정 3종:
  - `RECALL_FOUND` — 입력 모델명이 있고, 정규화한 모델 토큰이 **정확히 한 건**의 리콜 기록(제품 이름·설명·제목)에 낱말로 들어 있다.
  - `NO_MATCH` — 출처가 정상 응답했고 입력에 브랜드와 모델이 다 있는데 일치 기록이 0건. 화면 문구는 "No matching recall record found in CPSC as of <시각>" — **"안전하다" 고 쓰지 않는다.**
  - `HOLD` — 이유 3종: `AMBIGUOUS_MODEL`(모델명이 없거나 §6.1 길이 미만, 브랜드로는 기록이 있음) · `CONFLICT`(모델 토큰이 2건 이상에 걸리거나 브랜드 기록이 여럿인데 모델로 못 가름) · `NO_DATA`(출처 오류·시간 초과·빈 입력·출처가 다루지 않는 종류로 표시된 입력).
- 숫자 규칙: 판정 카드는 `evidence[]` 에 `recall_number` 와 `url` 이 둘 다 있는 항목의 값만 그린다. 없으면 그 칸은 "—". LLM 글 속 숫자는 카드 값과 다르면 요약을 숨기고 카드만 보인다(코드로 대조).
- 조회 3개(M4-12): 브랜드(없으면 제품)로 `ProductName=` 과 `RecallTitle=` 를 한 번씩, 모델이 쓸 만하면 모델로 `ProductName=` 한 번 — 리콜 번호로 합친다. 셋 중 **하나라도** 실패하면 `HOLD/NO_DATA`(일부만 받은 답으로 "리콜 없음" 이라 말하지 않는다). 이유: v2 놓침 24113 은 기록의 상품 이름에 브랜드가 없고 `Title` 에만 있어 `ProductName=브랜드` 로 안 왔다. `judge()` 규칙은 그대로.
- 최종 확정은 사람: 카드 아래 고정 문구 "This is a lookup, not a safety certification. Confirm on the official notice." + 원문 링크.
- 화면: §8.

### 4.3 브라우저 runtime
- 무엇: 시작 커밋의 `skills/agentify-website/runtime/` 를 **그대로 복사**해 `site/runtime/` 에 둔다(자작 금지 — 1단계 스펙 탈락을 피하는 가장 싼 길). `site/site.js` 가 `boot()` 로 붙인다.
- 규칙: 런타임 파일은 고치지 않는다. 고칠 일이 생기면 🔴 `질문`. `site/runtime/SOURCE.txt` 에 출처 저장소·커밋 해시·라이선스(Apache-2.0)를 적는다.
- 한도(깊이·호출 수·원격 호출·시간): 런타임 기본값을 쓰고 값은 M0 에서 읽어 §6.1 에 적는다.
- 예외: 런타임이 못 뜨면 3.1 직접 조회는 계속 된다(조회 칸은 런타임에 기대지 않는다).

### 4.4 LLM 키 화면 (선택, BYOK)
- 무엇: 런타임의 설정 화면을 쓴다. 라우터 주소·모델·키를 방문자가 넣는다. 기본 라우터는 두지 않는다(우리 돈·키 없음).
- 규칙: 키는 그 브라우저의 localStorage 에만. URL·매니페스트·프롬프트·트레이스·피어 요청에 넣지 않는다. `Remove key` 로 지울 수 있다. 키가 없으면 "Assistant needs your LLM API key" 를 보이고 3.1 조회 칸으로 안내.
- 브라우저에서 바로 되는 라우터만 안내한다(OpenAI·OpenRouter·LiteLLM·로컬 Ollama). 저장소·사이트 어디에도 키를 넣지 않는다.

### 4.5 다른 사이트와 주고받기
- 받기(불림): 매니페스트 `peer_policy` 를 열어 두고 `linking.exports` 에 `recall_gate` 를 낸다. 호출 주소는 `<사이트 주소>/recall_gate`.
- 판정 코드가 호출자 브라우저에서도 돌아야 한다 — M0-07 결과 **2안 채택**(§9, `docs/runtime-notes.md`). 후보였던 안(1안: 스펙 §3.3 의 coded-tool 묶음으로 `recall-core.js` 를 같이 낸다. 2안: 호출 사이트가 `recall-core.js` 를 모듈로 불러 자기 site action 으로 등록하는 3줄 예시를 README 에 준다). 정한 답을 §9 에 적는다.
- 보내기(부름): §5.5 의 피어 하나를 동의 카드 뒤에 부른다.
- private context: 피어에게 `sly_data` 를 넘기지 않는다(기본 차단 유지). 키는 피어 출처로 안 간다.
- 데모 가게: `shop/` — 가짜 상품 3개(실제 리콜 1건의 상품, 같은 브랜드 다른 모델, 모델명 없는 상품), 장바구니, Checkout. 진짜 결제·계정·개인정보 입력 칸 없음.

### 4.6 측정
- 무엇: `eval/` — 정답 셋으로 판정 규칙의 적중·놓침을 잰다. 방법·크기·목표는 §6.2, 결과는 §6.3.
- 규칙: 평가용 셋은 규칙을 고칠 때 보지 않는다(조정용만 본다). 채점 기준 파일의 sha256 을 첫 평가 전에 `eval/SEAL.txt` 에 적고, 평가 스크립트가 해시가 다르면 멈춘다. LLM 단독(도구 없이 같은 질문)과 같은 셋으로 비교한다.

## 5. 콘텐츠 목록

### 5.1 화면
조회·채팅 한 쪽(`site/index.html`), 불러 쓰는 법(`site/integrate.html`), 측정표(`site/eval.html`), 데모 가게(`shop/index.html`).

### 5.2 site action
`check_recall`(조회+판정, read) · `get_recall`(리콜 번호로 한 건 원문, read). 쓰기 action 없음.

### 5.3 데이터 출처 (2026-11-23 직접 호출)

| 순위 | 출처ID | 무엇 | 어디 | 키 | 오늘 본 것 | 판정 |
|---|---|---|---|---|---|---|
| 1 | `us-cpsc` | 미국 소비자 제품 리콜 | `https://www.saferproducts.gov/RestWebServices/Recall?format=json&ProductName=…` (`RecallNumber=`, `RecallDateStart=` 도 됨) | 없음 | HTTP 200, 0.45초, JSON 배열, `access-control-allow-origin: *` | **씀** |
| 2 | `us-nhtsa` | 미국 자동차 리콜 | `https://api.nhtsa.gov/recalls/recallsByVehicle?make=&model=&modelYear=` | 없음 | HTTP 200, 0.50초, 요청 Origin 을 그대로 허용 | 나중에(§10) |
| 2 | `us-openfda` | 미국 식품·의약품 회수 | `https://api.fda.gov/food/enforcement.json?search=…` | 없음(키 없으면 호출 수 제한) | HTTP 200, 0.74초, `access-control-allow-origin: *` | 나중에(§10) |
| 3 | `kr-recall` | 한국 리콜(소비자24·공공데이터포털) | 확인 필요 | 필요한 것으로 보임 — 확인 필요 | 안 불러 봄 | 안 씀(키를 저장소·브라우저에 둘 수 없음) |

- 대안 순서: `us-cpsc` 가 브라우저에서 막히면 → 미리 받아 둔 `site/data/cpsc-snapshot.json`(같은 출처 파일, 받은 날짜 표시) 으로 읽고 화면에 "snapshot <날짜>" 를 보인다.
- 빈 결과도 HTTP 200 `[]` 로 온다(확인) → `NO_MATCH`/`HOLD` 가름은 §4.2 규칙으로.

### 5.4 깊게 팔 사례 (데모·영상의 주인공)
CPSC 리콜 번호 **26067** — Peloton Original Series Bike+ (모델 PL02), 2025-11-06. 원문: https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards

| 항목 | 원문(API 응답, 2026-11-23) | 우리 앱이 뽑은 값 | 판정 |
|---|---|---|---|
| 리콜 번호 | `26067` | M1-10 에서 채움 | 일치/불일치 |
| 날짜 | `2025-11-06` | 〃 | 〃 |
| 대수 | `About 833,000` | 〃 | 〃 |
| 대상 | 모델 PL02, 일련번호가 "T" 로 시작 | 〃 | 〃 |
| 위험 | 안장 기둥이 사용 중 부러질 수 있음 | 〃 | 〃 |
| 신고 | 부러짐 3건, 그중 낙상 부상 2건 | 〃 | 〃 |
| 조치 | 사용 중지, 무료 수리(직접 다는 안장 기둥 무료 제공) — `Repair` | 〃 | 〃 |
| 판매 | 2020-01 ~ 2025-04, 약 $2,495 | 〃 | 〃 |

- 이 표를 `docs/case-facts.md` 로 옮겨 "우리 앱 값" 칸을 실제 실행 결과로 채운다(M0-06, M1-10). 사이트 `eval.html` 에도 같은 표를 보인다.
- 같은 브랜드의 다른 기록 둘(23201 · 2023-05-11 자전거, 21702 · 2020-10-15 페달)이 있어 보류 시연에 그대로 쓴다: "Peloton bike" 만 넣으면 `HOLD/AMBIGUOUS_MODEL`, 모델이 두 건에 걸리게 넣으면 `HOLD/CONFLICT`, 출처를 끊으면 `HOLD/NO_DATA`. 두 기록의 모델 표기는 M0-06 에서 원문으로 확인.
- 화면·영상에는 리콜 공지의 글만 쓴다. 제품 사진·로고는 안 쓴다(§11-3).

### 5.5 피어 후보 (보내기)
스펙 저장소 `docs/agentic_websites.md` 등재 사이트 중 M1-12 에서 매니페스트를 실제로 받아 본다: 1순위 Deadline Desk(`https://deadline-desk-agent.pages.dev/`), 2순위 Agent Atlas(`https://agent-atlas-phi.vercel.app/`). 200 + CORS + 네트워크 이름 일치가 되는 첫 번째를 쓴다. 둘 다 안 되면 보내기는 데모 가게 ↔ Recall Gate 로만 보이고 §11 에 적는다.

확정: Deadline Desk (2026-11-24, 매니페스트 HTTP 200·CORS `*`·네트워크 `deadline_desk` — `docs/source-check.md` ②). Agent Atlas 도 200 이라 예비. 실제 호출 성공은 아직 확인 안 함.

### 5.6 데이터 이용 조건

| 출처 | 조건 문서 | 우리가 지킬 것 | 확인 |
|---|---|---|---|
| `us-cpsc` | https://www.cpsc.gov/Recalls/CPSC-Recalls-Application-Program-Interface-API-Information | 원문 링크 표시, 조회 시각 표시, CPSC 가 보증한다는 표현 금지 (조건 문서에 이 셋을 요구하는 문구는 없다 — 우리가 스스로 지키는 보수적 약속) | 확인함 2026-11-23 (WebFetch 요약): 페이지에 이용 조건·출처 표시·재배포·보증 문구 없음. 가장 가까운 문장 "The API provides machine readable access to publicly available recall information visible on cpsc.gov." · "The information is publicly available to consumers and businesses as well as software and application developers." (공개 정보, 개발자 사용 허용). 사이트 전체 약관은 못 읽음 — 확인 못 함 |
| `us-nhtsa` | https://www.nhtsa.gov/nhtsa-datasets-and-apis | (안 씀) | 확인 못 함 2026-11-23 — 안 씀. 조건 문서가 `403 Access Denied` (curl·WebFetch 둘 다) |
| `us-openfda` | https://open.fda.gov/terms/ · https://open.fda.gov/license/ (응답 `meta` 에 적힌 주소) | (안 씀) | 확인함 2026-11-23 (안 씀): 약관 "Unless otherwise noted, the content, data, documentation, code, and related materials on openFDA is public domain and made available with a Creative Commons CC0 1.0 Universal dedication." · 출처 표시 "While not required … we ask that proper credit be given" (예: "Data provided by the U.S. Food and Drug Administration (https://open.fda.gov)") · "FDA makes no warranties about the work" · 라이선스 문서 "you should not imply endorsement by the author or the affirmer" · 기기 데이터의 GMDN 용어는 별도 라이선스(AI 학습 등 금지) — 쓰게 되면 그 필드는 빼고 "Data provided by the U.S. Food and Drug Administration" 표시 |
| 런타임 | 스펙 저장소 LICENSE (Apache-2.0) | `site/runtime/LICENSE.txt` 유지, `SOURCE.txt` 에 출처 | 확인함 |

## 6. 숫자

### 6.1 한도 (값 + 근거)
| 이름 | 값 | 근거 |
|---|---|---|
| 조회 시간 초과 | 8초 | 오늘 응답 0.45초의 약 18배, 느린 회선 여유. 넘으면 `HOLD/NO_DATA` |
| 모델 토큰 최소 길이 | 3글자(글자+숫자 섞임 또는 4글자 이상) | "PL02" 는 통과, "X"·"2" 같은 흔한 토큰이 우연히 걸리는 것 방지. 조정용 셋으로 다시 본다 |
| 붙여 보는 이웃 낱말 수 | 최대 4개 | 2개까지는 `EX-D112-05`(ex·d112·05)처럼 세 조각으로 쪼개진 모델명을 놓쳤다(§6.3 봉인 셋 측정 뒤 원인 확인). 5개 이상은 우연히 맞는 엉뚱한 낱말이 늘어 더 안 올림 |
| 조회 수 | 최대 3개(상품 이름·제목·모델) | 한 가지 필드로만 물으면 브랜드가 다른 필드에만 있는 기록을 놓친다(24113). 더 늘리면 느리고 출처에 부담, 둘 이하는 놓침이 남는다. 시간 초과는 조회마다 8초(병렬) |
| 카드에 보이는 기록 수 | 최대 3건 | `CONFLICT` 때 고를 수 있게, 화면 한 장에 들어가는 수 |
| 입력 길이 | 칸마다 80자 | 리콜 제품 이름 길이 범위 안 |
| 런타임 실행 한도 | 런타임 기본값 그대로: 피어 호출 4회(같은 피어 1회) · 에이전트 24회 · 질의 90초 · 코드 도구 15초 · action 180초 (표: `docs/runtime-notes.md` ③) | 스펙 §3.1 "bounded execution"; 우리 조회 8초는 이 안에 든다 |
| 영상 길이 | 110초 이하 | 요강 "2분 미만" 에서 10초 여유 |

### 6.2 목표 (목표일 뿐, 결과 아님)
- 정답 셋: 리콜 있는 상품 20 + 리콜 기록 없는 상품 20 + 보류가 정답인 입력 6(3종×2). 조정용/평가용 반반(10+10+3 씩). 리콜 없는 쪽 절반은 "같은 브랜드, 리콜 대상이 아닌 모델"(어려운 것).
- 목표: 평가용에서 놓친 리콜 0건, 리콜 없는 상품을 `RECALL_FOUND` 로 낸 것 1건 이하, 보류 6건 중 6건 보류.
- 비교: 같은 평가용 입력을 LLM 단독(도구 없음)에 물은 결과. 근거 번호·URL 을 맞게 댄 비율도 같이 적는다.

### 6.3 측정값 (실제로 잰 것만)
| 무엇 | 값 | 언제·명령 |
|---|---|---|
| `us-cpsc` 응답 | HTTP 200, 0.45초, 7,698바이트 | 2026-11-23 `curl …ProductName=Peloton` |
| CPSC 리콜 건수 | 2024: 305 · 2025: 420 · 2026(~11/19): 530 | 2026-11-23, 날짜 범위 조회의 배열 길이 |
| 판정, 평가용 23개 (실제 CPSC 조회, `site/data/eval.json`) | 리콜 있음 10: 적중 9 · 놓침 1(`test-recall-09`) · 잘못 짚음 0 · 보류 0 / 리콜 없음 10: 맞게 없음 10 · 잘못 잡음 0 · 보류 0 / 보류 3: 맞게 보류 2 · 보류 못 함 1(`test-hold-23`) | 2026-11-24 `node eval/run.mjs --set test --out site/data/eval.json` (한 번만 실행) |
| 목표(§6.2) 대비 | 놓친 리콜 0건 → **못 미침(1건)** · 잘못 잡음 ≤1 → 충족(0) · 보류 6건 중 6 → 평가용은 3건 중 2 → **못 미침** | 같은 실행 |
| 원인 (측정 뒤 확인, 규칙은 안 고침) | `test-recall-09`: 모델 `EX-D112-05` 가 세 조각(ex·d112·05)으로 쪼개지는데 `recordWords` 는 인접 두 낱말까지만 붙여서 못 찾음. `test-hold-23`: 입력의 `sourceDown:true`(출처 끊김 흉내)를 실행기가 처리하지 않아 실제 조회가 성공함 — 판정 규칙 문제가 아니라 평가 실행기의 빠짐 | 코드 읽기 + `RecallNumber=26161` 원문 |
| 판정, 새 시험 셋 test2 46개 (v2 — 낱말 4개 붙이기·sourceDown 흉내 고친 뒤, 실제 CPSC 조회, `site/data/eval2.json`) | 리콜 있음 20: 적중 19 · 놓침 1(`test2-recall-20`) · 잘못 짚음 0 · 보류 0 / 리콜 없음 20: 맞게 없음 20 · 잘못 잡음 0 · 보류 0 / 보류 6: 맞게 보류 6 · 이유 틀림 0 · 보류 못 함 0 | 2026-11-25 `node eval/run.mjs --set test2 --out site/data/eval2.json` (한 번만 실행, 규칙은 안 고침) |
| v2 놓침 원인 (읽기만) | `test2-recall-20` (Husqvarna 330LK, 리콜 24113): CPSC 원문에서 모델 `330LK` 는 `Description` 에만 있고 제품 이름은 `Gas-powered Grass Trimmers`. 코드 경로의 정확한 원인은 이번 바퀴에 추적 안 함 — 규칙 고침은 별도 조각 | `RecallNumber=24113` 원문 |
| 판정, 새 시험 셋 test3 46개 (v3 — M4-12 의 RecallTitle 조회를 더한 뒤, 실제 CPSC 조회, `site/data/eval3.json`) | 리콜 있음 20: 적중 20 · 놓침 0 · 잘못 짚음 0 · 보류 0 / 리콜 없음 20: 맞게 없음 20 · 잘못 잡음 0 · 보류 0 / 보류 6: 맞게 보류 6 · 이유 틀림 0 · 보류 못 함 0 | 2026-11-25 `node eval/run.mjs --set test3 --out site/data/eval3.json` (한 번만 실행, 규칙은 안 고침). 셋에는 상품 이름에 브랜드가 없는 기록 4개가 들어 있음. 봉인 확인은 실행 뒤 `shasum -a 256 -c SEAL3.txt` 로 따로 함(실행기가 test3 에 SEAL.txt 를 보던 빠짐을 같은 바퀴에 고침, 파일은 실행 전후 같음) |
| 조정용 23개 (참고) | 적중 10 · 놓침 0 · 맞게 없음 10 · 맞게 보류 3. 조정 중 하나 찾아 고침: 리콜 제품 이름에 브랜드가 없는 기록(Grizzly `G0815 … Planers`)은 브랜드 조회에 안 걸려서, 모델로도 한 번 더 조회해 번호로 합침 | `node eval/run.mjs --set dev` (고친 뒤) |
| LLM 단독 비교 | 아직 없음 | M2-06 |

## 7. 겉모습
- 관공서 공지 느낌의 차분한 한 쪽. 바탕 흰색/짙은 남색 글자, 판정 색 3개(리콜 = 빨강, 일치 없음 = 회색, 보류 = 호박색) — 색만으로 구분하지 않고 낱말·아이콘 모양을 같이.
- 시스템 글꼴, 외부 글꼴·그림·추적 스크립트 없음. 360px 폭에서 가로 스크롤 없음. 키보드만으로 조회 가능.
- 남의 로고·제품 사진·음악 없음.

## 8. 화면
- `index.html`: 위 — 한 줄 소개 + 조회 칸 3개 + `Check`. 가운데 — 판정 카드(판정 낱말 · 이유 · 근거 표 · 원문 링크 · 조회 주소 · 시각 · 고정 문구). 아래 — 에이전트 채팅(키 없으면 안내 한 줄) · "For agentic sites" 호출 주소 복사 칸.
- `integrate.html`: 호출 주소, `links.json` 에 넣을 3줄, 돌려주는 JSON 모양, 판정 3종의 뜻, "HOLD 를 받으면 사람에게 물어라".
- `eval.html`: §5.4 사례 표 + §6.3 측정표 + 정답 셋 만드는 법 + 한계.
- `shop/index.html`: 상품 3개, 장바구니, Checkout → 동의 카드 → 판정 → 결제 버튼 잠금/사람 선택.

## 9. 기술 결정
- 구성: 빌드 없는 정적 파일(HTML + ES 모듈). 프레임워크·번들러·서버·DB 없음. 의존 패키지는 런타임 사본뿐.
- 도구: Node 22 이상(런타임 테스트가 요구), `node --test`. 브라우저 확인은 Playwright 가 이미 있으면 쓰고, 없으면 M0-03 에서 `npx playwright` 한 번 설치(dev 전용).
- 명령과 기대 마지막 줄:
  - `node --test tests/ 2>&1 | grep -E "^# (pass|fail)"` → `# fail 0`
  - `node scripts/check_spec.mjs` → `SPEC OK 7/7` (스펙 §6 상호운용 검사 7개를 하나씩)
  - `node eval/run.mjs --set dev` → `EVAL dev …` 한 줄(적중·놓침 수)
  - `bash scripts/serve.sh` (site 8081 + shop 8082 를 한 번에, 둘 다 CORS `*`, 주소는 `127.0.0.1` — 출처가 달라진다)
- 폴더: `site/`(공개되는 사이트 — `runtime/` `data/` 포함) · `shop/`(데모 가게) · `tests/` · `scripts/` · `eval/` · `captures/`(화면 캡처) · `제출본/`. (`build/` `logs/` `temp/` 이름은 .gitignore 에 걸리니 쓰지 않는다.)
- 배포: Cloudflare Workers 정적 자산(감독 계정, 감독이 `wrangler deploy` — 설정은 저장소 밖). 공개 저장소 https://github.com/soilrist/recall-gate (develop) · 데모 https://recall-gate.soilrist.workers.dev (`site/`) · 데모 가게 https://recall-gate-shop.soilrist.workers.dev (`shop/`, 다른 출처). CORS 는 `site/_headers`·`shop/_headers`(`Access-Control-Allow-Origin: *`). GitHub Pages 를 안 쓴 이유: 런타임(`engine.js` 44줄)이 매니페스트를 **출처 뿌리** `/agent-manifest.json` 에서 찾는데 Pages 는 `/recall-gate/` 하위 경로라 안 맞음. `.html` 주소는 확장자 없는 주소로 307 넘김(따라가면 200). 감독 확정(2026-11-27).
- 비밀·개인정보: API 키·토큰·실명·이메일·전화번호를 저장소·사이트·캡처에 넣지 않는다. 조회 입력은 어디에도 저장하지 않는다(브라우저 → CPSC 로만 간다). 분석·추적 스크립트 없음.
- 피어 호출 때 판정 코드를 싣는 방법: **2안 채택** — 호출 사이트가 `recall-core.js` 를 모듈로 불러 자기 `local-only` site action 으로 등록하고 자기 매니페스트 `actions.agentTools` 에 올린다(README 에 예시 3줄). 이유: 코드 도구는 호출자 브라우저에서 돌지만 네트워크가 막혀 CPSC 조회를 못 하고, 피어 site action 은 피어 출처에서 돌며 `website_*` 도구가 되지 못한다. 근거 줄 번호: `docs/runtime-notes.md` ④.

## 10. 범위 밖
- 자동차(`us-nhtsa`)·식품·의약품(`us-openfda`)·한국 리콜 — 출처는 확인했지만 이번엔 CPSC 한 곳만 깊게.
- 로그인·알림 구독·가격 비교·상품 추천·결제. 서버·DB.
- "안전함" 판정. 법률·의료 조언.
- 런타임 자작·개조.

## 11. 열린 질문
1. ~~피어 호출 때 site action 이 호출자 브라우저에서 도는가~~ — M0-07 답: 안 됨(코드 도구는 네트워크 없음, 피어 action 은 피어 출처에서 실행) → §4.5 2안 채택. 감독 확정(2026-11-25).
2. ~~데모 가게를 올릴 **두 번째 출처**~~ — `recall-gate-shop.soilrist.workers.dev` (§9 배포 줄). 감독 확정(2026-11-27).
3. ~~영상에 실제 브랜드 이름이 든 리콜 공지 글이 보여도 되는가~~ — 감독 확인(2026-11-25, https://cognizant-agenticweb.devpost.com/rules): 영상에 허락 없는 남의 상표·음악이 들어가면 안 된다. → 영상에서는 이름을 가리고(`?mask=1`) 리콜 번호로만 말한다. 사이트·글에서 공지 글을 그대로 인용하는 것은 그대로 둔다.
4. LLM 단독 비교에 쓸 키 — 감독이 환경변수로만 준다(M2-06).
5. 스펙 0.3 과 0.2 중 심사 기준 — 요강은 "제출 시작 시점 버전". 0.2 커밋을 따르되 M2-09 에서 현재 main 의 검사 도구로도 한 번 돌려 본다.
