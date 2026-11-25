# ROADMAP — 순서

> 루프는 **INBOX 에 할 일이 없을 때** 여기서 맨 위의 안 끝난 조각을 집는다.
> 조각 = 커밋 하나 크기(10분 안팎). **ID 는 한번 붙이면 안 바꾼다** — 커밋 꼬리말 `Slice: M0-02` 로 추적한다.
> 체크는 루프가 커밋 후 `[x]` 로. 마일스톤이 전부 `[x]` 면 감독이 `release` 제안 → 버전 `0.<M>.0`.
> 🔴 로 막힌 조각은 `[!]` + 이유, 루프는 건너뛴다. **사람만 할 수 있는 조각**(계정 콘솔·결제·엔진 설치)은 `[!] 사람: <할 일> — 기다리는 마일스톤: M2, M3` 로 적는다 → 감독 보고 맨 앞.
> 콘텐츠 종류(DESIGN §5)마다 마일스톤이 하나씩은 있어야 한다 (`conventions/Reference.md` §1). 보이는 조각의 합격 기준엔 "레퍼런스 시트 대조 통과"가 들어간다.
> **마일스톤마다 마지막 두 조각**: `M<n>-처음 하는 사람 통 플레이` (새 세이브·기본 지급품·목표 기기 입력으로 이 마일스톤 기능을 처음부터 지나가는 테스트 — `conventions/PlayerEye.md`) 와 `[!] 사람: 🎮 M<n> 5분 해 보기 — 계속 / 고쳐`. 사람이 안 해 본 마일스톤이 2개 쌓이면 감독이 루프를 멈춘다 (DIRECTOR.md).

> **이 대회만의 바꿈(기획, 2026-11-23):** 마일스톤 끝의 `[!] 사람: 🎮` 줄은 `[!] 감독: M<n> 검수` 로 대신한다. "레퍼런스 시트 대조" 는 `docs/DESIGN.md` §7·§8 대조로 읽는다. 공통 합격: 구현 조각은 `node --test tests/ 2>&1 | grep -E "^# fail"` → `# fail 0`. 런타임(`site/runtime/`)은 고치지 않는다. 키·실명·이메일은 어떤 파일에도 넣지 않는다. 스펙·런타임은 커밋 `e4a8727d5c6807233b8976f28494bbdac7bc1c6e` 것만.
> **일정:** 마감 2027-01-12 01:00 KST. M0 11/27 · M1 12/7 · M2 12/18 · M3 **12/28** 까지(남는 2주는 영상·제출 여유).

## M0 — 뼈대·데이터 확인 (합격: 새로 받은 저장소에서 테스트가 통과하고, 로컬 주소에서 빈 사이트와 런타임이 뜨고, 출처·사례 사실이 문서로 확정)
- [x] M0-01 `.gitignore` 정리(`node_modules/` `test-results/` `playwright-report/` `제출본/footage/` `.env*`) + `LICENSE`(MIT, 저작자 `soilrist`, 2026) — 합격: `git check-ignore -q .env; echo $?` → `0`, `git check-ignore -q site/index.html; echo $?` → `1`, `head -1 LICENSE` → `MIT License`
- [x] M0-02 런타임·템플릿 가져오기 — 스펙 저장소를 커밋 `e4a8727d…` 로 받아 `skills/agentify-website/runtime/` 를 `site/runtime/` 에 그대로 복사, `site/runtime/SOURCE.txt`(저장소·커밋·Apache-2.0) 작성, 스펙 글은 `docs/spec/worldwide_agentic_web_mvp_spec.md` 로 사본 — 합격: `grep -c e4a8727d5c6807233b8976f28494bbdac7bc1c6e site/runtime/SOURCE.txt` → `1`, `ls site/runtime/index.js site/runtime/LICENSE.txt` 오류 없음, `node --version` 이 v22 이상
- [x] M0-03 빈 사이트 + 테스트 뼈대 — `site/index.html`(영어 한 줄 소개만), `package.json`(`"type":"module"`, 스크립트 `test`), 템플릿의 `tests/` 를 가져와 통과시키기 — 합격: `node --test tests/ 2>&1 | grep -E "^# (pass|fail)"` → `# fail 0` 이고 pass 1 이상, `python3 -m http.server 8081 -d site & sleep 1; curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8081/` → `200`
- [x] M0-04 출처 확인 ① `us-cpsc` — `ProductName`·`RecallNumber`·날짜 범위·빈 결과·`Origin` 헤더를 붙인 호출 5가지를 실제로 하고 명령·HTTP 코드·`access-control-allow-origin` 값·첫 200바이트를 `docs/source-check.md` 에 적는다 — 합격: `grep -c "access-control-allow-origin" docs/source-check.md` ≥ 1, `grep -c "HTTP 200" docs/source-check.md` ≥ 4
- [x] M0-05 이용 조건 확인 — DESIGN §5.6 의 조건 문서를 실제로 읽고 문구(재배포·출처 표시·보증 금지)를 인용해 §5.6 "확인" 칸을 채운다. 못 읽은 건 "확인 못 함 + 이유" — 합격: `sed -n '/^### 5.6/,/^## 6/p' docs/DESIGN.md | grep -c "확인 필요 — M0-05"` → `0`
- [x] M0-06 사례 사실 → `docs/case-facts.md` — 리콜 26067 을 `RecallNumber=26067` 로 받아 DESIGN §5.4 표의 "원문" 칸을 응답 필드 이름과 함께 옮기고, 23201·21702 의 모델 표기·날짜·대수도 원문으로 적는다. 받은 JSON 은 `tests/fixtures/cpsc-26067.json` 등으로 저장 — 합격: `python3 -c "import json;print(json.load(open('tests/fixtures/cpsc-26067.json'))[0]['Products'][0]['NumberOfUnits'])"` → `About 833,000`, `grep -c "26067\|23201\|21702" docs/case-facts.md` ≥ 3
- [x] M0-07 런타임 읽기 — `site/runtime/README.md`·`actions.js`·`remote.js`·`sandbox.js` 를 읽고 ① `boot()` 쓰는 법 ② site action 선언법 ③ 실행 한도 기본값 ④ **피어로 불렸을 때 site action·coded tool 이 호출자 브라우저에서 도는지** 를 `docs/runtime-notes.md` 에 파일·줄 번호와 함께 적고, DESIGN §6.1 "런타임 실행 한도" 와 §9 "피어 호출 때 판정 코드를 싣는 방법" 을 채운다. 답이 "둘 다 안 됨" 이면 INBOX 🔴 `질문` — 합격: `grep -c "미정 — M0-07\|M0-07 에서 런타임 기본값" docs/DESIGN.md` → `0`
- [x] M0-08 두 출처 로컬 세우기 — `scripts/serve.sh`(`site` 는 `127.0.0.1:8081`, `shop` 은 `127.0.0.1:8082`, 둘 다 CORS 헤더 `*`), `shop/index.html` 빈 쪽 — 합격: `curl -s -D- -o /dev/null -H "Origin: http://127.0.0.1:8082" http://127.0.0.1:8081/index.html | grep -i access-control-allow-origin` 한 줄 나옴
- [x] M0-98 (README 는 `npm test` 로 적음 — Node 23 에서 `node --test tests/` 는 실패) 처음 하는 사람 통 점검 — 임시 폴더에 새로 받은 사본에서 README 순서 그대로 실행. 막힌 곳은 README 를 고친다 — 합격: `node --test tests/` 종료 코드 0, `bash scripts/serve.sh` 뒤 두 주소 모두 200 (출력 마지막 줄을 STATUS 에 인용)
- [x] 감독: M0 검수 — 2026-11-25: 26067 을 실제 CPSC 로 조회해 `case-facts.md` 원문 칸과 같음 확인, 피어 2안 확정
- [x] 감독: 요강 문구 확인 — 2026-11-25 규칙 쪽을 직접 읽음: 영상에 남의 상표가 나오면 안 됨 → 영상에서는 이름을 가리고 번호로 말한다(M4-08·M4-10, DESIGN §11-3)

## M1 — 핵심 동작 (합격: 키 없이 사례 한 건의 판정 카드가 뜨고, 로컬 두 출처 사이에서 가게가 우리 네트워크를 불러 결제를 멈춘다)
- [x] M1-01 `site/recall-core.js` `judge(input, records)` — DESIGN §4.2 판정 3종·보류 이유 3종, 저장한 응답(`tests/fixtures/`)만으로 테스트 — 합격: 테스트 이름에 `RECALL_FOUND` `NO_MATCH` `AMBIGUOUS_MODEL` `CONFLICT` `NO_DATA` 다섯이 다 보이고 `# fail 0`
- [x] M1-02 `checkRecall(input)` — CPSC 조회(시간 초과 §6.1) + `judge` + `evidence[]`·`query_url`·`checked_at`. fetch 는 주입해 테스트 — 합격: 시간 초과·HTTP 500·빈 배열 세 경우 테스트가 각각 `HOLD/NO_DATA`·`HOLD/NO_DATA`·`NO_MATCH`(브랜드·모델 있음) 를 확인, `# fail 0`
- [x] M1-03 실제 호출 한 번 — `node scripts/try.mjs "Peloton" "Bike+" "PL02"` — 합격: 출력에 `RECALL_FOUND` `26067` `About 833,000` 과 `cpsc.gov/Recalls/2026/` 주소가 보인다(출력을 STATUS 에 인용)
- [x] M1-04 조회 칸 + 판정 카드(`site/index.html`, LLM 없음) — 근거는 `recall_number` 와 `url` 이 있을 때만 그리고 없으면 "—", 고정 문구 포함 — 합격: 브라우저 테스트가 PL02 입력 뒤 카드에 `26067` 과 원문 링크 `href` 를 확인, `captures/card-recall.png` 를 **열어 보고** §7·§8 대조(판정 낱말·색·링크·시각이 보임, 360px 가로 스크롤 없음)
- [x] M1-05 보류 3종 화면 — "Peloton bike"(모델 없음) / 두 건에 걸리는 입력 / 출처 끊김(테스트에서 fetch 막기) — 합격: `captures/hold-ambiguous.png` `hold-conflict.png` `hold-nodata.png` 를 열어 보고 각 카드에 `On hold` 와 이유 문장·"what to do next" 한 줄이 있다
- [x] M1-06 네트워크·매니페스트 — `site/recall_gate.network.json`(에이전트 3개, §4.1), `agent-manifest.json`, `links.json`, `.well-known/nsdeploy.json`, `site-actions.js`(`check_recall`·`get_recall`) — 합격: 런타임 검증 함수로 네트워크를 읽는 테스트가 통과하고, front agent 이름을 일부러 틀리게 한 사본은 거부된다(`# fail 0`)
- [x] M1-07 런타임 붙이기 `site/site.js` — 키 없으면 "Assistant needs your LLM API key" + 조회 칸 안내, 런타임이 못 떠도 조회 칸은 동작 — 합격: 브라우저 테스트 2개(키 없음 문구 / `runtime/index.js` 를 막아도 M1-04 통과), `captures/assistant-nokey.png` 열어 봄
- [x] M1-08 에이전트 경로(키 없이 검사) — 템플릿의 `tests/scripted_model.mjs` 로 "front → recall_finder → `website_check_recall` → plain_summarizer" 한 바퀴 — 합격: 테스트가 tool 호출 인자(`brand`·`model`)와 결과의 `verdict` 를 확인, `# fail 0`
- [x] M1-09 요약 숫자 대조 — LLM 요약 속 숫자·날짜가 카드 값과 다르면 요약을 숨기고 카드만 — 합격: 틀린 대수(`900,000`)를 말하는 가짜 모델로 테스트 → 요약 숨김, 카드의 `About 833,000` 은 그대로
- [x] M1-10 사례 표 채우기 (7/10 일치, 3줄 불일치 → STATUS #0020) — `node scripts/case_table.mjs` 가 26067 을 실제로 조회해 `docs/case-facts.md` 의 "우리 앱 값"·"판정" 칸과 `site/data/case-26067.json` 을 쓴다 — 합격: 표 8줄 전부 `일치`, 아니면 다른 줄을 STATUS 에 적고 🟡
- [x] M1-11 데모 가게 `shop/` — 상품 3개·장바구니·Checkout, 가게 자신의 2-에이전트 네트워크와 `links.json`(→ `http://127.0.0.1:8081/recall_gate`), 동의 카드 → 판정 → 결제 버튼 잠금 + `Proceed anyway`/`Cancel order` — 합격: 스펙 저장소 `tests/linking/` 방식(가짜 라우터)의 브라우저 테스트가 "동의 전에는 8081 로 요청 0건 → 승인 뒤 매니페스트 요청 → 결과에 `RECALL_FOUND`" 를 확인, `captures/shop-gate.png` 열어 봄
- [x] M1-12 보내기 피어 확정 — DESIGN §5.5 후보의 `agent-manifest.json` 을 `curl -H "Origin: …"` 로 받아 200·CORS·네트워크 이름을 `docs/source-check.md` 에 적고, 되는 첫 번째를 `site/links.json` 에 넣는다. 둘 다 안 되면 §5.5·§11 에 그렇게 적는다 — 합격: `docs/source-check.md` 에 후보마다 HTTP 코드 줄이 있고 §5.5 에 "확정:" 한 줄
- [x] M1-98 (합격 문구 대신 `bash scripts/fresh_check.sh | tail -1` → `FRESH passed 6 failed 0` — 브라우저 테스트가 playwright 테스트 러너가 아닌 node 스크립트라서, STATUS #0023 🟡) 처음 하는 사람 통 점검 — 새 사본에서 README 대로 두 출처를 띄우고 흐름 3.1·3.3 을 브라우저 테스트로 처음부터 — 합격: `npx playwright test | tail -3` 에 `passed` 있고 `failed` 없음
- [x] 감독: M1 검수 — 2026-11-25: 캡처 10장 열어 봄(글자 읽힘·판정 색·보류 이유 보임), 실제 브라우저+실제 CPSC 로 조회해 `RECALL FOUND 26067` 확인. 흠 4개 → M4-06·07·08·09
- [!] 감독: GitHub 공개 저장소 만들기 + Pages 켜기(Actions 배포, `site/`) + 데모 가게용 **두 번째 출처** 하나(다른 계정/조직의 Pages 또는 다른 정적 호스팅) → 주소 셋을 DESIGN §9 에 적기 — https://github.com/new — 기다리는 마일스톤: M2, M3

## M2 — 완성·스펙 적합 검사·측정 (합격: 공개 주소에서 스펙 §6 검사 7개가 통과하고 측정표가 사이트에 있다)
- [x] M2-01 `scripts/check_spec.mjs` — 스펙 §6 검사 7개를 로컬 두 출처에서 하나씩(2-에이전트+매니페스트 / 브라우저 실행 / 근거 능력 1개 / 승인 후 피어 로드 / 키가 피어 출처 요청에 없음 / private context 차단 / 잘못된 네트워크·순환·한도 초과·거부된 출처가 보이는 오류로 멈춤) — 합격: `node scripts/check_spec.mjs | tail -1` → `SPEC OK 7/7`, 항목마다 근거 한 줄
- [x] M2-02 키 새는지 검사 — 가짜 키 `sk-TEST-…` 를 넣고 한 바퀴 돈 뒤 모든 요청 URL·본문·트레이스·localStorage 밖 저장을 훑는다 — 합격: 라우터 출처 밖 요청에서 가짜 키 0건, `Remove key` 뒤 localStorage 에 0건
- [x] M2-03 정답 셋 만들기 — `eval/items.dev.json`·`eval/items.test.json`(§6.2 크기), 항목마다 정답과 근거(리콜 번호 또는 "기록 없음을 확인한 조회 주소·날짜"). 판정 코드를 쓰지 않는 별도 스크립트 `eval/build_items.mjs` + 원문 확인. `eval/RUBRIC.md`(채점 기준) — 합격: `node eval/count.mjs` → `dev 10/10/3 test 10/10/3`
- [x] M2-04 봉인 — `shasum -a 256 eval/RUBRIC.md eval/items.test.json > eval/SEAL.txt`, `eval/run.mjs` 는 해시가 다르면 멈춘다 — 합격: RUBRIC 을 한 글자 바꾼 사본으로 실행 → 종료 코드 1 + `SEAL MISMATCH`
- [x] M2-05 규칙 측정 — 조정용으로 `judge` 를 다듬고(§6.1 값이 바뀌면 근거와 함께 고침), 그 뒤 **한 번만** 평가용 실행 → DESIGN §6.3 과 `site/data/eval.json` 에 적중·놓침·잘못 잡음·보류 수와 놓친 항목 이름 — 합격: `node eval/run.mjs --set test | tail -1` 이 `EVAL test` 로 시작, `grep -c "아직 없음 | M2-05" docs/DESIGN.md` → `0`. 목표(§6.2)에 못 미쳐도 숫자 그대로 적는다
- [!] M2-06 (키 대기) LLM 단독 비교 — 같은 평가용 입력을 도구 없이 LLM 에 물어 판정·근거 번호 맞춤 비율을 잰다. 키는 환경변수로만, 응답 원문은 `eval/llm-alone.jsonl` — 합격: §6.3 "LLM 단독 비교" 줄에 모델 이름·날짜·수치
- [x] M2-07 `site/eval.html` — 사례 표(§5.4) + 측정표 + 정답 셋 만든 법 + 한계("목표" 와 "측정값" 을 다른 표로) — 합격: `captures/eval.png` 열어 봄, 쪽 안의 모든 숫자가 `site/data/*.json` 에서 온다(하드코딩 grep 0건)
- [x] M2-08 `site/integrate.html` — 호출 주소·`links.json` 3줄·돌려주는 JSON·판정 3종 뜻·HOLD 처리 — 합격: 쪽의 예시 `links.json` 을 그대로 쓴 가게 사본으로 M1-11 테스트 통과
- [x] M2-09 스펙 0.3 도구로도 한 번 — 현재 main 의 `tests/linking/` 검사를 우리 두 출처에 돌려 보고 차이를 `docs/runtime-notes.md` 에 — 합격: 결과 마지막 줄 인용. 실패 항목이 0.2 스펙 문구와 관계 있으면 🟡
- [x] M2-10 다듬기 — §7·§8 대조(모바일 360px, 키보드만으로 조회, 색 말고 낱말로도 구분, 오류 문구), 보내기 피어(§5.5) 동의 카드 흐름 — 합격: `captures/` 의 데스크톱·모바일 6장을 열어 보고 체크리스트 통과
- [!] M2-11 (주소 대기) 공개 주소 검사 — `curl -s -D- -H "Origin: https://example.org" <데모 주소>/agent-manifest.json` 이 200 + `access-control-allow-origin`, `recall_gate.network.json` 도 같음, `node scripts/check_spec.mjs --base <데모 주소> --shop <가게 주소>` → `SPEC OK 7/7`
- [x] M2-98 처음 하는 사람 통 점검 — 새 사본·새 브라우저 프로필로 흐름 3.1~3.4 전부 — 합격: 브라우저 테스트 `failed` 없음 + `SPEC OK 7/7`
- [!] 감독: LLM 키를 환경변수로 넣어 M2-06 풀기 + 실제 키로 BYOK 채팅 한 번(브라우저에서 눈으로) — 기다리는 마일스톤: M3
- [!] 감독: M2 검수 — 측정표 v1 숫자 대조 끝(2026-11-25). 남은 것: 공개 주소에서 사례 한 건 직접 조회(주소 대기) — 기다리는 마일스톤: M3

## M3 — 제출본 (합격: `제출본/` 만 보고 사람이 30분 안에 제출할 수 있다)
- [x] M3-01 영어 `README.md` — 무엇·왜·데모 주소·부르는 법 3줄·판정 규칙·한계·데이터 출처와 조건·런타임 출처·로컬 실행 — 합격: README 의 명령을 새 사본에서 그대로 실행해 통과, 실명·이메일 0건
- [x] M3-02 `제출본/devpost-description.md`(영어) — 심사 4항목 순서(기술 구현·디자인·잠재 영향·아이디어)로, 숫자는 §6.3 측정값만·목표는 "target" 이라고 표시, 따르는 스펙 커밋 해시 한 줄 — 합격: 글의 모든 숫자가 `site/data/eval.json`·`docs/case-facts.md` 에 있다(대조 스크립트 0건 불일치)
- [x] M3-03 스크린샷 — `제출본/screenshots/` 4장(판정 카드 · 가게 결제 멈춤 · 보류 · 측정표), 가로 1280 이상 — 합격: 4장을 열어 보고 키·개인정보·남의 로고 0
- [x] M3-04 `제출본/video-script.md`(영어 대본 + 한국어 뜻) — 주인공은 리콜 26067 한 건. 순서: 문제 한 문장 → 조회 → 가게가 불러 결제 멈춤 → 보류 3종 → 측정표 → 부르는 주소. 장면마다 화면·말·초 — 합격: 초 합계 ≤ 110, 영어 낱말 수 ≤ 260
- [x] M3-05 `제출본/rules-checklist.md` — 요강 항목마다 충족 근거(공개 URL·영문 설명·스크린샷·영상 2분 미만·AI 생성 영상 아님·상표·음악 없음·스펙 버전) — 합격: 항목마다 파일 경로나 주소, "확인 필요" 0건
- [x] M3-06 공개 전 점검 — 키·토큰·이메일·전화·실명 훑기 — 합격: `git grep -nE "sk-[A-Za-z0-9]{20}|@gmail|@naver|010-[0-9]{4}"` 0줄(테스트용 가짜 키 표기는 `sk-TEST` 만), 사이트의 바깥 링크 전부 200
- [x] M3-07 `제출본/SUBMIT.md`(한국어, 사람용 순서표) — 단계마다 주소·붙여 넣을 파일 경로·걸리는 시간 — 합격: 단계마다 URL 또는 경로가 있고 "알아서" 같은 말 0건
- [x] M3-08 (선택) 등재 PR 글 — 스펙 저장소 `docs/agentic_websites.md` 에 넣을 한 줄을 `제출본/listing-pr.md` 로 — 합격: 기존 표 형식과 칸 수가 같다
- [!] 감독: 최종 검수 + (선택) 등재 PR 올리기 — https://github.com/cognizant-ai-labs/agentic-web — 기다리는 마일스톤: M3
- [!] 사람: 영상 녹화(브라우저 화면 + 본인 영어 목소리, 2분 미만, 음악 없음) → 유튜브 **공개** 업로드 — https://studio.youtube.com · 대본 `제출본/video-script.md` — 2027-01-08 까지
- [!] 사람: Devpost 가입·대회 등록·제출 — https://cognizant-agenticweb.devpost.com/ · 순서표 `제출본/SUBMIT.md` — **2027-01-11(월) 밤까지**(마감 1/12 01:00 KST)

## M4 — 감독 검수 뒤 보강 (합격: 새 봉인 시험을 한 번 더 재서 v1·v2 를 나란히 싣고, 카드가 사례 표 10/10, 영상에 남의 이름이 안 보인다)
> 감독 결정(2026-11-25): v1 측정값은 **그대로 남긴다**(목표 미달 포함). 고친 규칙은 **새로 만든 v2 셋으로만** 다시 잰다. v1 평가용으로 다시 재지 않는다.
- [x] M4-01 `recordWords` 가 세 조각 이상으로 쪼개지는 모델명을 찾게 — 이웃한 낱말을 2개까지만 붙이던 것을 4개까지(값과 근거를 §6.1 에) — 합격: 테스트 "EX-D112-05 모양(글자·숫자 세 조각)" 과 "붙여서 생긴 엉뚱한 낱말로 잘못 잡지 않음" 이 있고 `# fail 0`, `node eval/run.mjs --set dev | tail -1` 이 잘못잡음 0·놓침 0
- [x] M4-02 평가 실행기가 `sourceDown:true` 를 흉내 낸다(그 항목만 fetch 를 실패시켜 `checkRecall` 에 넣음) + 봉인 파일을 세트마다 따로(`SEAL.txt` 는 v1 그대로, v2 는 `SEAL2.txt`) — 합격: 가짜 항목 하나로 `HOLD/NO_DATA` 를 확인하는 테스트, `shasum -a 256 -c eval/SEAL.txt` 전부 OK(v1 안 바뀜)
- [x] M4-03 새 시험 셋 `eval/items.test2.json` — 리콜 20 / 무리콜 20(절반은 같은 브랜드의 다른 모델) / 보류 6(3종×2). dev·test 와 겹치는 모델 0. `RUBRIC.md` 는 안 고침, `build_items.mjs` 로 만들고 바로 봉인 — 합격: `node eval/count.mjs` 에 `test2 20/20/6`, 겹침 검사 0, `shasum -a 256 -c eval/SEAL2.txt` OK. **이 조각에서는 판정 코드를 돌리지 않는다**
- [x] M4-04 v2 를 **한 번만** 잰다 → `site/data/eval2.json`, DESIGN §6.3 에 v2 줄(v1 줄은 그대로). 숫자가 나빠도 그대로 — 합격: `node eval/run.mjs --set test2 --out site/data/eval2.json | tail -1` 이 `EVAL test2` 로 시작, v1 `site/data/eval.json` 의 `git diff --stat` 0줄
- [x] M4-05 `eval.html` 에 v1·v2 를 두 표로(무엇을 고친 뒤인지 한 줄씩) — 합격: 쪽의 숫자가 두 JSON 에서만 옴, `captures/eval.png` 를 다시 찍어 열어 봄
- [x] M4-06 카드·`toEvidence` 에 세 칸 더: 대상(`Description`), 신고(`Injuries[0].Name`), 판매(`Retailers[0].Name`). 긴 글은 두 줄 뒤 `<details>` 로 접는다. 값은 원문 그대로, 없으면 "—" — 합격: `node scripts/case_table.mjs | tail -1` → 10/10 일치, 360px 가로 스크롤 없음, 요약 숫자 대조(M1-09) 테스트 `# fail 0`
- [x] M4-07 가게 결제 멈춤 카드에도 근거(번호·날짜·대수·위험·조치)를 보인다 — 지금은 이유 한 줄과 링크뿐 — 합격: `captures/shop-gate.png` 를 다시 찍어 다섯 값이 보임, 결제 잠금 테스트 그대로 통과
- [x] M4-08 녹화용 이름 가림 `?mask=1` (조회 쪽·가게 둘 다) — 화면 글에서 상품·브랜드 이름, 원문 주소 속 이름까지 `▮▮▮▮` 로 바꾸고, 쪽 위에 "Names hidden for this recording" 한 줄. 판정·번호·숫자는 안 바꾼다. 조회 칸의 예시 글자도 실제 브랜드가 아닌 말("e.g. the name on the label")로 — 합격: `?mask=1` 로 사례 한 건을 돌린 뒤 `document.body.innerText` 와 입력칸 값에 사례 브랜드 이름 0회(대소문자 무시)이고 `26067`·`About 833,000` 은 보임, `?mask` 없는 쪽은 그대로
- [x] M4-09 캡처 서버의 JSON 형식(`tests/card.browser.mjs` 의 `types` 에 `.json` 이 없음)을 고치고 캡처·`제출본/screenshots/` 4장을 다시 찍는다 — 지금 1번 그림에 "The chat assistant could not start" 가 찍혀 있다(실제 사이트는 켜짐 — 감독이 2026-11-25 실제 브라우저로 확인) — 합격: 4장과 바뀐 캡처를 열어 봄, 그 문구 0회, 조회 쪽 테스트에 "assistant 가 켜짐" 확인 한 줄
- [x] M4-10 글 맞추기 — `제출본/video-script.md`(장면 2 는 브랜드 이름을 말하지도 보이지도 않게: 리콜 번호 26067 과 "an exercise bike" 로, 화면 주소에 `?mask=1`; 장면 5 는 v1→고침→v2 순서로 정직하게), `devpost-description.md`·`README.md`·`rules-checklist.md` 의 숫자 — 합격: 대본에 사례 브랜드 이름 0회, 초 합계 ≤110, 영어 낱말 ≤260, `node scripts/check_description.mjs` → `DESCRIPTION NUMBERS OK`
- [x] M4-11 연결 상대를 새 주소로 — Deadline Desk 가 `https://deadline-desk-agent.pages.dev/` 로 옮겼다(감독 확인 2026-11-25: manifest 200, CORS `*`, network `deadline_desk`, front_man 그대로). `site/agent-manifest.json`·`site/links.json`·`docs/DESIGN.md` §5.5·`docs/source-check.md` 의 `deadline-desk-agent.vercel.app` 을 전부 바꾸고 옮긴 날짜를 source-check 에 한 줄 — 합격: `git grep -n "deadline-desk-agent.vercel.app" -- site shop | wc -l` → 0, `node scripts/check_public.mjs | tail -1` → `DEAD LINKS 0`, `node scripts/check_spec.mjs | tail -1` → `SPEC OK 7/7`
- [x] M4-12 놓친 리콜의 진짜 원인 고치기 — v2 의 놓침 `test2-recall-20`(리콜 24113)은 **찾기**에서 빠졌다: CPSC 는 `ProductName=<브랜드>` 로 이 기록을 안 준다(기록의 상품 이름이 일반 명칭뿐이고 브랜드는 `Title` 에만). `RecallTitle=<브랜드>` 는 준다. `buildQueryUrls` 에 `RecallTitle` 조회를 더하고 리콜 번호로 합친다(판정 규칙 `judge()` 는 안 바꾼다). 조회 하나가 실패하면 지금 규칙대로 HOLD/NO_DATA(값과 근거를 DESIGN §4.2·§6.1 에) — 합격: 실제 응답 조각으로 "상품 이름에 브랜드가 없는 기록도 찾는다" 와 "같은 브랜드의 다른 모델은 RECALL_FOUND 가 아니다" 와 "두 조회 중 하나만 실패해도 '리콜 없음'으로 말하지 않는다" 테스트, `# fail 0`, `node eval/run.mjs --set dev | tail -1` 잘못잡음 0·놓침 0, `git diff c4f2428 -- site/recall-core.js` 에 `judge` 바뀐 줄 0
- [x] M4-13 새 시험 셋 `eval/items.test3.json` — 리콜 20(그중 4 는 상품 이름에 브랜드가 없는 기록) / 무리콜 20(절반은 같은 브랜드의 다른 모델) / 보류 6(3종×2). dev·test·test2 와 겹치는 모델 0. `RUBRIC.md` 는 안 고침, 만들고 바로 `SEAL3.txt` 로 봉인 — 합격: `node eval/count.mjs` 에 `test3 20/20/6`, 겹침 검사 0, `(cd eval && shasum -a 256 -c SEAL.txt SEAL2.txt SEAL3.txt)` 전부 OK. **이 조각에서는 판정 코드를 돌리지 않는다**
- [x] M4-14 v3 를 **한 번만** 잰다 → `site/data/eval3.json`, DESIGN §6.3 에 v3 줄(v1·v2 줄은 그대로), `eval.html` 에 v3 표. 숫자가 나빠도 그대로. 같은 손질로 `eval.html` 사례 표의 "the rest are shown as 'not extracted'" 는 안 맞는 줄이 있을 때만 보이게 — 합격: `node eval/run.mjs --set test3 --out site/data/eval3.json | tail -1` 이 `EVAL test3` 로 시작, `git diff --stat c4f2428 -- site/data/eval.json site/data/eval2.json` 중 이 조각이 만든 변화 0줄, `captures/eval.png` 를 열어 봄
- [x] M4-15 가림(`?mask=1`) 빈틈 — ① "Sold at" 값에 다른 가게 이름(Dick's Sporting Goods·ebay.com·Amazon.com 등)이 그대로 보인다 → 조회 쪽·가게 둘 다 그 값을 통째로 가린다 ② `eval.html?mask=1` 도 사례 표의 상품·브랜드·가게 이름을 가린다 ③ `tests/mask.browser.mjs` 의 `types` 에 `.mjs` 가 없어 대화 도우미가 안 켜진 채 찍힌다(실제 사이트는 켜짐) → 고치고 `captures/mask-lookup.png`·`mask-shop.png` 다시 찍기, `lookup-error.png` 의 같은 문구도 확인 — 합격: 테스트가 세 쪽에서 가게 이름(Sold at 원문의 낱말)·사례 브랜드 0회와 "The chat assistant could not start" 0회를 확인, `node tests/mask.browser.mjs | tail -1` → `MASK OK`, 캡처를 열어 봄
- [x] M4-16 화면 손질과 제출 그림 — ① 가게 멈춤 카드와 "Pay (demo)" 단추가 붙어 있다 → 간격 ② 가게 멈춤 카드에도 조회 카드와 같은 빨간 세모 표시 ③ `제출본/screenshots/` 는 세로 2700~3900px 라 Devpost 에서 안 읽힌다 → 4장 모두 1280×853(3:2), 입력 폼 말고 **카드가 가운데** 오게 다시 찍는다 — 합격: `sips -g pixelWidth -g pixelHeight 제출본/screenshots/*.png` 전부 1280×853(또는 2배), 4장을 열어 보고 판정 낱말·리콜 번호·위험 문장이 그림 안에 다 보임, 남의 이름은 규칙 문서(DESIGN §11)대로
- [x] M4-17 글 맞추기 2 — ① `제출본/devpost-description.md` 의 "The judging rule was not changed after either run." 는 다른 줄과 어긋난다 → "규칙은 매번 봉인·측정 전에 정했고, 회차 사이에만 바꿨다" 는 사실대로 ② 놓침 원인을 M4-12 사실대로(브랜드로 물은 조회가 기록을 못 가져왔다), v3 결과 추가, Limits 도 같이. DESIGN §6.3·README 도 ③ `video-script.md` 장면 3·4 화면 주소도 `?mask=1`, 측정표 장면은 `eval.html?mask=1` ④ 다른 점 한 문단(사실만, 다른 참가작 이름 없이): 소비재 전체를 그 자리에서 조회 · 모르면 HOLD 3종을 결정으로 돌려줌 · 결제 잠금은 사람이 푼다 · 봉인한 시험을 회차마다 한 번만 잼 · 스펙 7/7 과 키 유출 시험 ⑤ `SUBMIT.md` 0단계에 `DEAD LINKS 0`, `listing-pr.md` 는 지금 공식 목록 표 형식과 다시 대조(확인 날짜 적기) — 합격: `node scripts/check_description.mjs | tail -1` → `DESCRIPTION NUMBERS OK`, `node scripts/check_video_script.mjs | tail -1` → `VIDEO SCRIPT OK`, 대본의 화면 주소 중 `?mask=1` 없는 줄 0(끝 주소 장면 제외)
- [x] M4-98 처음 하는 사람 통 점검 — `bash scripts/fresh_check.sh | tail -1` → `failed 0`, `node scripts/check_spec.mjs | tail -1` → `SPEC OK 7/7`, `node scripts/check_public.mjs` → `SECRET HITS 0`·`DEAD LINKS 0`
- [x] M4-18 제출 그림·가림·폰 화면 마무리 — ① `제출본/screenshots/4-measurements.png` 에 측정 숫자가 하나도 없다(맨 위 사례 표만 찍힘) → `scripts/shots.mjs` 4번을 v3 표(`found 20`·`NO_MATCH 20`·`held 6`)와 Targets 표가 한 장에 함께 보이게 찍는다(안 들어가면 Items 칸을 좁히지 말고 화면 배율로) ② `3-hold.png` 는 상품을 `bike` 로 넣어 보통말 bike 까지 가려져 "The ▮▮▮▮'s seat post" 가 되고, 모델명 PL02 는 그대로 보인다 → 시험·그림·대본 입력을 `Bike+` 로 바꾸고, `mask.js`(두 사본)가 결과 안 `Model <이름>` 도 가린다. 보통말은 안 가린다 ③ `captures/mask-shop.png` 가 M4-16 전 것(세모·간격 없음) → 다시 찍기 ④ `eval.html` 360px 에서 Targets 표의 v2·v3 칸이 화면 밖이라 v1 NOT met 만 보인다 → measured·met 를 한 칸으로 합쳐(예 `0 — met`) 360px 안에 다 들어오게 ⑤ 1번 그림 위 잘린 Check 단추가 없게 — 합격: `node tests/mask.browser.mjs | tail -1` → `MASK OK`(Model 이름 가림·보통말 bike 안 가림 확인 포함), `node tests/eval.browser.mjs | tail -1` 통과(360px 에서 Targets 표 scrollWidth ≤ clientWidth 확인 포함), `node scripts/check_video_script.mjs | tail -1` → `VIDEO SCRIPT OK`, `npm test` fail 0, 그림 4장·mask-shop·eval-mobile 을 열어 보고 위 ①~⑤ 를 그림마다 한 줄씩 적음, 봉인·`site/data/eval*.json` diff 0
- [!] 감독: M4 검수 — 새 캡처·스크린샷 눈 확인, v2 숫자 대조 — 기다리는 마일스톤: M3 최종 검수

## 나중에 (순서 안 정함)
- `us-nhtsa`(자동차)·`us-openfda`(식품·의약품) 출처 붙이기
- 한국 리콜 출처(키 필요 — 서버 없이 못 함)
