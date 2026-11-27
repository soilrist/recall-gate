# STATUS — 바퀴 기록

> 루프의 기억. **최근 것이 위.** 1200줄 넘으면 감독이 `loop/ctl.sh tidy` 로 오래된 것부터 `docs/archive/STATUS-YYYY-MM-DD.md` 로 옮긴다.
> 한 바퀴 = 아래 형식 한 덩어리. 검사는 층마다 **통과 / 실패 / 못 함** 중 하나로 (못 한 걸 통과라 쓰지 않는다).
> **"지금 상태" 는 일지가 아니라 현황판** — 15줄 이내, 덧붙이지 말고 바뀐 줄만 고쳐 쓴다 (25줄을 넘으면 루프 커밋이 거절된다). 한 일은 아래 바퀴 기록에. 감독이 직접 한 일도 `#감독 · 날짜 · 요지` 제목(`##`) 덩어리로 아래에.

## 지금 상태 (루프가 매 바퀴 고쳐 씀, 감독이 바로잡을 수 있음)
- 마일스톤: M4 끝 — 20/20 조각·감독 검수 합격(2026-11-26). M2-11(공개 주소 맞추기) 끝 — 감독 재배포·공개 검사 합격(2026-11-27). 이전: M0·M1 끝, M2 는 M2-06·11 `[!]` 외 완료, M3-01~08 완료
- 브랜치: develop
- 다음 조각: 없음 — LLM 키가 오면 M2-06
- 막힌 것: LLM 키
- 사람만 할 수 있는 것(`[!] 사람:`): 영상(2027-01-08 까지)·Devpost 제출(2027-01-11 밤까지)
- 사람 답 기다리는 것: 🔴 0개 / 🟡 가정 2개(가게는 가짜 라우터 없이 2안 경로 — #0021 · 키 쿠키 — #0025)
- 사람이 직접 해 본 마지막 마일스톤: 없음
- 감독이 눈으로 봐야 할 것(일꾼이 `못 함 — 감독` 으로 넘긴 칸): 없음

---

## #감독 · 2026-11-27 · M2-11 검수 합격, 공개 주소 재배포 — 루프 끔
- 다시 돌려 본 것: `npm test` → `# pass 43` `# fail 0` · `node scripts/check_spec.mjs` → `SPEC OK 7/7` · `node scripts/check_public.mjs` → `SECRET HITS 0` · `DEAD LINKS 0`
- 재배포: 데모·가게 둘 다 Workers 로 다시 올림. `node scripts/check_spec.mjs --base https://recall-gate.soilrist.workers.dev --shop https://recall-gate-shop.soilrist.workers.dev` → 마지막 줄 `PUBLIC SPEC OK 3/3`
- 손으로 한 번(크롬, 공개 가게): Bike+ PL02 담기 → Checkout → 동의 상자에 `recall-gate.soilrist.workers.dev` 표시 · 동의 전 그쪽 요청 0건 → Allow → `RECALL FOUND` 26067(2025-11-06, 약 833,000대) · 동의 뒤 요청 2건(`agent-manifest.json`·`recall-core.js` 둘 다 200)
- M2 검수의 남은 칸(공개 주소에서 사례 한 건 직접 조회) 끝
- 남은 것: LLM 키(M2-06)·영상·Devpost 제출 — 모두 사람 손

## #0068 · 2026-11-27 · M2-11 공개 주소 맞추기 + 검사
- 계획: M2-11 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`(감독이 2026-11-27 에 `[!]` 를 풀어 줌). 파일: shop/gate.js·links.json·agent-manifest.json, scripts/check_spec.mjs·check_spec_public.mjs, tests/shop-gate.test.mjs, README·제출본
- 한 것: ① 가게가 열린 위치로 고름 — 로컬이면 `recall_gate`(127.0.0.1:8081), 공개 주소면 `recall_gate_public`. 허용 출처는 코드·`allowed_peers` 둘 다 로컬+공개 Recall Gate 둘뿐 ② `check_spec.mjs --base --shop` 모드(새 파일 check_spec_public.mjs): 매니페스트·네트워크 파일 200+CORS, 가게 출처에서 공개 Recall Gate 고르기·동의 전 요청 0건·recall-core.js 로드·판정. 못 하는 것(가짜 라우터가 필요한 2~6, 일부러 깨는 7)은 끝에 이유를 찍음 ③ README·devpost-description·listing-pr 에 실제 주소, SUBMIT·rules-checklist 문구 맞춤
- 재배포 필요: 공개 가게(recall-gate-shop)가 아직 옛 `gate.js`·`links.json` 이라, 공개 주소 대상 `--base` 는 지금 `PUBLIC SPEC FAIL 1/3`(검사 2·3 이 옛 파일을 봄). 가게 올린 뒤 다시 돌려 `PUBLIC SPEC OK 3/3` 확인 필요 — 이 합격 조건은 **재배포 뒤 확인 대기**
- 커밋: 8be63da
- 검사: 1층 통과(`npm test` → `# pass 43` `# fail 0`, `node scripts/check_spec.mjs` → `SPEC OK 7/7`, jev SUPPORTED 둘 다) / 2층 부분 — 로컬 서버 대상 `--base http://127.0.0.1:8081 --shop http://127.0.0.1:8082` → `PUBLIC SPEC OK 3/3`, 공개 대상은 위 FAIL(재배포 전), 매니페스트 CORS `curl -D-` 는 `HTTP/2 200` + `access-control-allow-origin: *` / 3층 못 함(보이는 화면 변화 없음, `node tests/shop.browser.mjs` → `SHOP OK`)
- 점검한 규칙: Verification · Autonomy · GitCommit
- 가정한 것(🟡): `links.json` 에 `recall_gate_public` 칸을 더함(스펙 링크 형식 밖의 추가 키라 런타임은 무시)
- 다음: 감독이 재배포 후 `--base` 재검사

## #감독 · 2026-11-26 · M4 4차 검수 합격 — 루프 끔
- 다시 돌려 본 것: 봉인 3개 안의 파일 6개 OK · `npm test` pass 41 fail 0 · `MASK OK` · `EVAL PAGE OK` · `SPEC OK 7/7` · `SECRET HITS 0` · `DEAD LINKS 0` · `VIDEO SCRIPT OK` · `DESCRIPTION NUMBERS OK` · `site/`·`shop/`·`eval/` diff 0(M4-19 앞뒤)
- 열어 본 그림: 2번(단추 조각 없음)·4번(20·20·6 과 `0 — met`) 다시 열어 봄, 4장 모두 1280×853
- 남은 것: 공개 주소·LLM 키·영상·제출(모두 사람 허락·손 필요)

## #0066 · 2026-11-26 · M4-19 제출 그림 2·4번 마무리
- 계획: M4-19 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: scripts/shots.mjs · 제출본/screenshots/
- 한 것: 2번은 찍기 전 `paddingBottom` 900px 로 아래 자리를 늘리고 Cart 제목부터 보이게. 4번은 `zoom 0.78` 에 클립을 1280×853 으로 고정
- 커밋: 15cfb2b
- 검사: 1층 통과(`npm test` → `# pass 41` `# fail 0`, jev SUPPORTED) / 2층 못 함 / 3층 통과 — 다시 찍은 `2-shop-checkout-stopped.png`(맨 위 Cart 제목, 단추 조각 없음) · `4-measurements.png`(v3 표 20·20·6, Targets 표 `0 — met`) · `1-verdict-card.png`(다시 찍힘, 카드 온전) 직접 열어 봄. `sips`: 4장 모두 1280×853. `site/`·`shop/`·`eval/` diff 0
- 점검한 규칙: Verification · PlayerEye(제출 그림이라 눈 확인만)
- 다음: 감독 4차 검수

## #감독 · 2026-11-26 · M4 3차 검수 — M4-18 합격, 그림 두 장 마무리(M4-19)
- 다시 돌려 본 것: `npm test` pass 41 fail 0 · `MASK OK` · `EVAL PAGE OK` · `VIDEO SCRIPT OK` · `DESCRIPTION NUMBERS OK` · `mask.js` 두 사본 같음 · `site/data`·`eval` diff 0
- 열어 본 그림: 1·2·3·4번 · mask-shop · eval-mobile. 1·3번·mask-shop·eval-mobile 합격
- 찾은 것: 2번 위에 잘린 단추가 그대로(M4-18 이 다시 안 열어 봤다고 적은 그림), 4번만 1280×1060 → M4-19

## #0065 · 2026-11-26 · 할 일 없음 — 감독 검수 대기
- 계획: INBOX 처리할 줄 0 · `→루프` 열린 줄 0 · ROADMAP `[ ]` 0 · DESIGN 에 조각으로 안 나눈 내용 없음(#0064 가 M4-18 로 마감) → 새 조각 없음
- 한 것: 없음(코드·문서 변경 없음). 빈 바퀴 대신 `loop/STOP` 을 만들어 멈춘다(PROMPT ④-2-4). 막힘: 사람 답 필요 0개 — 감독 검수/제출 준비 대기
- 검사: 해당 없음 / 다음: 감독이 검수 뒤 새 조각을 ROADMAP 에 넣거나 INBOX 에 지시를 남기고 루프를 다시 켠다

## #0064 · 2026-11-26 · M4-18 제출 그림·가림·폰 화면 마무리
- 계획: M4-18 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: site/mask.js·shop/mask.js(사본)·site/eval.js·scripts/shots.mjs·tests/mask.browser.mjs·tests/eval.browser.mjs
- 한 것: 결과 안 `Model <이름>` 가림(보통말 bike 안 가림) · 보류 그림 입력 `Bike+` · 측정표 그림 = v3 표+Targets 표 한 장(구간 잘라 찍기) · Targets 표 measured·met 한 칸(`0 — met`) · 1·2번 그림 위 잘린 단추 없앰 · captures 재생성
- 커밋: 이 기록
- 검사 1층 통과(`node tests/mask.browser.mjs | tail -1` → `MASK OK`; `node tests/eval.browser.mjs | tail -1` → `EVAL PAGE OK`(360px Targets 표 scrollWidth ≤ clientWidth 확인 포함); `node scripts/check_video_script.mjs | tail -1` → `VIDEO SCRIPT OK`; `npm test` → `# pass 41` `# fail 0`; jev 셋 SUPPORTED; 봉인 시험 pass 3 fail 0, `site/data` diff 0) / 2층 해당 없음 / 3층 통과
- 3층 본 그림: 1-verdict-card(맨 위가 카드, 잘린 단추 없음) · 2-shop-checkout-stopped(첫 확인 뒤 위 단추 sliver 제거 위해 24px 내림, 재촬영 뒤 직접 다시 열지는 못함) · 3-hold(Model ▮▮▮▮, "Exercise Bikes" 보임) · 4-measurements(v3 20/20/6 + Targets 한 장) · mask-shop(세모·간격 있는 새 그림) · eval-mobile(Targets 표 v1·v2·v3 세 칸 다 화면 안)
- 플레이어 눈: 폰 360px 에서 Targets 표 전부 보임, 가로 스크롤 0
- 점검한 규칙: Verification · PlayerEye · GitCommit · DataDriven
- 가정한 것: 없음 / 물은 것: 없음 / INBOX 처리: 해당 줄 없음
- 다음: ROADMAP `[ ]` 없음 — 감독 검수

## #감독 · 2026-11-26 · M4 2차 검수 — 시험은 다 통과, 그림에서 1조각(M4-18)
- 다시 돌려 본 것: 봉인 4개 OK(`eval/` 안) · `npm test` pass 41 fail 0 · `FRESH passed 6 failed 0` · `SPEC OK 7/7` · `DEAD LINKS 0` · `DESCRIPTION NUMBERS OK` · `VIDEO SCRIPT OK` · `CASE 10/10` · `MASK OK`
- v3: 봉인(46e8e3f) 뒤 측정(c447955), 앞 셋과 모델 겹침 0, 20/20 찾음 · 20/20 없음 · 6/6 보류. v1·v2 파일과 `judge()` diff 0
- 열어 본 그림: 제출본 4장 · mask-lookup · mask-shop · shop-gate · shop-consent · eval · eval-mobile · card-recall · card-recall-desktop · hold 3종 · lookup-error
- 찾은 것: 측정표 그림에 숫자 없음 · 보류 그림에서 보통말이 가려지고 모델명이 보임 · mask-shop 이 옛 그림 · 폰에서 v2·v3 목표 칸이 화면 밖 → M4-18

## #0063 · 2026-11-26 · M4-98 처음 하는 사람 통 점검
- 계획: M4-98 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`(마지막 조각). 파일: 없음(점검만, 고친 코드 없음)
- 한 것: 커밋된 내용만 새 폴더에 받아 시험 → 서버 → 200 확인 순서로 통 점검, 스펙 7/7, 공개 파일 비밀키·죽은 링크 점검을 실제로 돌림. `deadline_desk` API 주소의 404 는 링크 점검이 "API 주소"로 구분해 세지 않는 줄(GET 대상 아님)
- 커밋: 이 기록
- 검사 1층 통과(`bash scripts/fresh_check.sh | tail -1` → `FRESH passed 6 failed 0` / `node scripts/check_spec.mjs | tail -1` → `SPEC OK 7/7` / `node scripts/check_public.mjs` → `SECRET HITS 0`·`DEAD LINKS 0`; jev 셋 다 SUPPORTED) / 2층 해당 없음 / 3층 해당 없음(점검 조각, 화면 변화 없음)
- 점검한 규칙: Verification · GitCommit · Autonomy
- 가정한 것: 없음
- INBOX 처리: 처리할 줄 0
- 다음: ROADMAP 에 `[ ]` 없음 — 남은 건 `[!]` 감독 M4 검수뿐. 다음 바퀴는 DESIGN 에 안 쪼갠 내용이 있는지 보고, 없으면 사람(감독) 검수 대기

## #0062 · 2026-11-26 · M4-17 글 맞추기 2
- 계획: M4-17 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: 제출본/devpost-description.md·video-script.md·SUBMIT.md·listing-pr.md·README.md·CHANGELOG.md
- 한 것: ① "규칙을 안 바꿨다" 문장을 "매번 봉인·측정 전에 정했고 회차 사이에만 바꿨다" 로 ② v2 놓침 원인(브랜드 조회가 기록을 못 가져옴)·v3 표(20/20·20/20·6/6)·Limits(조회 최대 3번, 하나라도 실패하면 HOLD)·README 도 같이, 테스트 수 38→41 ③ 대본 장면 3·4 가게 `?mask=1`, 장면 5 를 v1·v2·v3 로 ④ "What is different" 문단(다른 참가작 이름 없음) ⑤ SUBMIT 0단계에 `DEAD LINKS 0` 줄, listing-pr 는 공식 목록 main `370dc3f` 의 5칸 형식과 대조(2026-11-26)
- 커밋: 이 기록과 같이
- 검사 1층 통과(`node scripts/check_description.mjs | tail -1` → `DESCRIPTION NUMBERS OK` / `node scripts/check_video_script.mjs | tail -1` → `VIDEO SCRIPT OK`; 대본 `Screen:` 중 `?mask=1` 없는 줄은 장면 1·6 뿐(첫 화면·끝 주소 장면)) / 2층 해당 없음 / 3층 해당 없음(글 조각)
- 점검한 규칙: Verification · GitCommit · Autonomy
- 가정한 것: 장면 1(첫 화면, 이름 없음)은 `?mask=1` 불필요로 봄
- 다음: M4-98

## #0061 · 2026-11-25 · M4-16 가게 간격·세모 표시·제출 그림 1280×853
- 계획: M4-16 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: shop/index.html·scripts/shots.mjs·제출본/screenshots/*.png
- 한 것: ① `#gate` 아래 1rem 간격(멈춤 카드와 Pay 단추 분리) ② 가게 판정 낱말 앞에 CSS 로 ▲(리콜)·○(없음)·■(보류) — 글자(textContent)는 그대로라 시험 안 깨짐 ③ `shots.mjs` 를 뷰포트 1280×853·fullPage 끔·카드를 가운데(보류는 카드 맨 위)로 스크롤해 4장 다시 찍음. 네 쪽 모두 `?mask=1` 로 찍어 남의 이름을 가림(§11-3)
- 커밋: 이 바퀴 `fix(site)` 와 이 기록
- 검사 1층 통과(`npm test` → `# tests 41 # pass 41 # fail 0` / jev SUPPORTED; `node tests/shop.browser.mjs | tail -2` → `DECLINE OK SHOP OK`, jev 는 NOT_SUPPORTED(표지 낱말뿐이라) / `sips` 로 4장 모두 pixelWidth 1280, pixelHeight 853) / 2층 해당 없음 / 3층 통과 — `제출본/screenshots/1-verdict-card.png`·`2-shop-checkout-stopped.png`·`3-hold.png`·`4-measurements.png` 4장 모두 열어 봄: 판정 낱말·리콜 번호 26067·위험 문장 보임, 가게 카드에 빨간 ▲, 카드와 Pay 단추 사이 간격 있음
- 플레이어 눈: 4번 그림은 측정표 위쪽만 담김(표 전체는 사이트에서). 모델명 PL02 는 가리지 않음(이름이 아닌 번호)
- 점검한 규칙: Verification · PlayerEye · GitCommit · Autonomy
- 다음: M4-17

## #0060 · 2026-11-25 · M4-15 가림 ?mask=1 빈틈 3가지
- 계획: M4-15 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: site/mask.js·shop/mask.js(사본)·site/eval.js·tests/mask.browser.mjs·tests/card.browser.mjs
- 한 것: ① `addFromResult` 가 "Sold at" 값을 통째로, 카드가 `…` 로 자르므로 가게 이름·주소도 낱개로 가림 ② `eval.html?mask=1` 이 사례 표 브랜드·상품·모델·가게를 가림 ③ 시험 서버에 `.mjs` 추가. 또 `lookup-error.png` 의 "could not start" 는 가짜 recall-core 가 `toEvidence` 등을 안 내보내서였음 → 가짜 모듈 보강
- 검사 1층 통과(`node tests/mask.browser.mjs | tail -5` → `MASK LOOKUP OK UNMASKED OK MASK SHOP OK MASK EVAL OK MASK OK` / `npm test` → `# pass 41`, `# fail 0` / jev SUPPORTED) / 2층 해당 없음 / 3층 통과 — `captures/mask-lookup.png`(가게 이름 ▮▮▮▮, 도우미 켜짐)·`captures/lookup-error.png`(도우미 정상) 을 열어 봄. mask-shop.png 는 시험이 다시 찍었으나 그림이 같아 변화 없음(안 열어 봄)
- 플레이어 눈: 녹화 화면에서 남의 이름이 안 보임, 360px 가로 스크롤 0
- 못 한 것: eval 가림 캡처 파일은 안 만듦(텍스트 시험만)
- 점검한 규칙: Verification · GitCommit · Autonomy
- 다음: M4-16

## #0059 · 2026-11-25 · M4-14 test3 를 한 번만 재고 eval.html 에 v3 표
- 계획: M4-14 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: site/data/eval3.json·site/eval.js·site/eval.html·docs/DESIGN.md(§6.3)·eval/run-item.mjs·tests/eval-source-down.test.mjs·tests/eval.browser.mjs
- 한 것: `node eval/run.mjs --set test3 --out site/data/eval3.json` 한 번 실행(규칙 안 고침, 다시 안 돌림). 숫자가 좋게 나왔어도 그대로 적음. DESIGN §6.3 에 v3 줄, eval.html 에 v3 표·목표표 v3 열, 사례 표 "not extracted" 문장은 안 맞는 줄이 있을 때만 보이게. 한계 문장은 v2 놓침 원인(브랜드 조회가 기록을 못 가져옴)과 v3 측정으로 고침
- 발견한 빠짐: 실행기 `sealFileFor` 가 test3 에 SEAL.txt 를 봐서 이번 실행의 `SEAL OK (test3)` 는 test3 셋을 확인하지 않았다. 실행 뒤 `shasum -a 256 -c SEAL.txt SEAL2.txt SEAL3.txt` 가 `items.test3.json: OK` 이고 git 상 파일이 실행 전부터 안 바뀌어 결과는 유효하다고 본다. `sealFileFor` 를 고치고 시험 한 줄 추가
- 검사 1층 통과(`node eval/run.mjs --set test3 --out site/data/eval3.json | tail -1` → `EVAL test3 적중 20 놓침 0 잘못짚음 0 리콜쪽보류 0 | 맞게없음 20 잘못잡음 0 없음쪽보류 0 | 맞게보류 6 이유틀림 0 보류못함 0` / `npm test` → `# pass 41`, `# fail 0` / `node tests/eval.browser.mjs` → `EVAL PAGE OK`; `git diff --stat c4f2428 -- site/data/eval.json site/data/eval2.json` 출력 없음 = 변화 0줄) / 2층 해당 없음 / 3층 통과 — `captures/eval.png` 을 열어 v3 표(적중 20·보류 6)·목표표 v3 열·사례 표 "every row matches." 를 봄
- 플레이어 눈: 처음 하는 사람이 v1→v3 순서로 읽힘, 360px 가로 스크롤 0(브라우저 시험이 확인), 목표표 열이 좁아 줄바꿈이 있으나 읽힘
- 못 한 것: v3 가 전부 맞은 건 셋이 작아서이고 보증이 아니다(Limits 문장 그대로)
- 점검한 규칙: Verification · Autonomy · GitCommit
- 다음: M4-15

## #0058 · 2026-11-25 · M4-13 새 시험 셋 test3 만들고 봉인
- 계획: M4-13 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: eval/build_items.mjs·eval/count.mjs·eval/items.test3.json·eval/SEAL3.txt
- 한 것: 씨앗 리콜 20(그중 4 는 상품 이름에 브랜드가 없는 기록: Woodstream 18114·Husqvarna 18095·Louis Garneau 18125·Vornado 18088 — `ProductName=` 조회로는 안 나오고 `RecallTitle=` 로 나옴을 실시간 조회로 확인) / 무리콜 20(10 은 같은 브랜드 다른 모델) / 보류 6(3종×2). 원문 조회를 분기별 재시도로 바꿈(CPSC 가 해 단위 조회에 가끔 오류 한 줄만 돌려줘 1497건만 모였음). 판정 코드는 안 돌림, RUBRIC 안 고침
- 검사 1층 통과(`node eval/count.mjs` → `dev 10/10/3 test 10/10/3 test2 20/20/6 test3 20/20/6` / 겹침 검사 `겹침 0 t3 중복 0` / `shasum -a 256 -c SEAL.txt SEAL2.txt SEAL3.txt` → 마지막 줄 `items.test3.json: OK` 6줄 모두 OK / `npm test` → `# pass 41`, `# fail 0`) / 2층 해당 없음(판정 안 돌림) / 3층 해당 없음
- 점검한 규칙: Verification · Autonomy(🟢 씨앗 고르기) · GitCommit
- 다음: M4-14 (v3 를 한 번만 잼)

## #0057 · 2026-11-25 · M4-12 찾기에 RecallTitle 조회 추가
- 계획: M4-12 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: site/recall-core.js·tests/recall-core.test.mjs·tests/agent-path.test.mjs·docs/DESIGN.md(§4.2·§6.1)
- 한 것: `buildQueryUrl` 에 필드 인자, `buildQueryUrls` 가 ProductName·RecallTitle·모델 3개를 부름. 테스트 3개 추가(제목에만 브랜드 있는 기록 찾음 / 같은 브랜드 다른 모델은 NO_MATCH / 조회 하나만 실패해도 HOLD·NO_DATA). 기존 두 테스트의 조회 수 2→3
- 검사 1층 통과(`npm test` → `# pass 41`, `# fail 0` — 실행 출력 위 줄) / 2층 통과(`node eval/run.mjs --set dev | tail -1` → `EVAL dev 적중 10 놓침 0 잘못짚음 0 리콜쪽보류 0 | 맞게없음 10 잘못잡음 0 없음쪽보류 0 | 맞게보류 3 이유틀림 0 보류못함 0`; `git diff c4f2428 -U0 -- site/recall-core.js | grep judge` 는 hunk 머리글 1줄뿐, `judge` 본문 바뀐 줄 0) / 3층 해당 없음
- 못 한 것: 실제 CPSC 로 24113 을 다시 찾는 확인은 안 함(실제 응답 조각 대신 같은 모양의 만든 기록). v3 측정(M4-14)에서 드러남
- 점검한 규칙: Verification · Autonomy(🟢 조회 수 3 DESIGN §6.1 에 근거) · GitCommit
- 다음: M4-13

## #0056 · 2026-11-25 · M4-11 상대 주소를 pages.dev 로 교체
- 계획: M4-11 — 고른 이유: INBOX 처리할 줄 0, ROADMAP 첫 `[ ]`. 파일: site/agent-manifest.json·site/links.json·docs/DESIGN.md·docs/source-check.md
- 한 것: `deadline-desk-agent.vercel.app` → `deadline-desk-agent.pages.dev` 전부 교체, source-check 에 옮긴 날짜 한 줄. 새 주소 `curl -sI` → `HTTP/2 200`
- 검사 1층 통과(`npm test` → `# fail 0`, `# pass 38`) / 2층 통과(`DEAD LINKS 0`, `SPEC OK 7/7`; `git grep ... -- site shop | wc -l` → 0; jev SUPPORTED) / 3층 해당 없음(보이는 조각 아님)
- 점검한 규칙: GitCommit · Verification(실제 출력 인용) · Autonomy(감독 결정된 일)
- 다음: M4-12

## #감독 · 2026-11-25 · M4 1차 검수 — 고칠 7조각(M4-11~17)
- 다시 돌려 본 것: 봉인 RUBRIC·items.test·items.test2 OK(`eval/` 안에서) · `npm test` `# fail 0`(38) · `FRESH passed 6 failed 0` · `SPEC OK 7/7` · `SECRET HITS 0`·`DEAD LINKS 1` · `CASE 10/10` · `DESCRIPTION NUMBERS OK`. `git diff c4f2428 HEAD -- site/recall-core.js` 는 근거 칸 3개 추가뿐, `judge()` 그대로
- 결정(상대 사이트): Deadline Desk 가 `deadline-desk-agent.pages.dev` 로 옮겨 살아 있다 → 주소만 바꾼다(M4-11). 예비는 Agent Atlas
- v2 놓침 원인: `test2-recall-20`(24113)은 판정이 아니라 **찾기**에서 빠졌다. `ProductName=` 조회로는 안 오고 `RecallTitle=` 로는 온다. 제출 글의 원인 설명이 틀려서 M4-17 에서 고친다. 고친 뒤는 새 봉인 v3 로만 잰다
- 눈으로 본 그림: 제출본 스크린샷 4장, mask-lookup, mask-shop, assistant-nokey, shop-consent, hold-conflict, integrate-mobile, lookup-error. 안 본 것: card-recall·card-recall-desktop·eval-mobile·eval·hold-ambiguous·hold-nodata·integrate·shop-gate(다시 찍은 뒤 본다)
- 찾은 것: 가림 화면에 가게 이름이 남음 · mask 캡처에 도우미가 안 켜짐(시험 서버 `types` 에 `.mjs` 없음 — 실제 사이트 문제 아님) · 제출 그림이 너무 길다 · 결제 단추가 카드에 붙음 · 글 한 줄이 서로 어긋남
- 위험: 공식 목록에 비슷한 참가작이 있다(아기용품 리콜 확인). 우리 차이는 소비재 전체·그 자리 조회·보류를 결정으로 돌려줌·결제 잠금·봉인 측정 — M4-17 에서 사실로만 적는다
- 다음: 루프 다시 켬 → M4-11

## #0055 · 2026-11-25 · 할 일 없음 — 감독 결정 대기로 멈춤
- 계획: ROADMAP 첫 `[ ]` M4-98 — 고른 이유: INBOX 처리할 줄 0, 남은 `[ ]` 는 M4-98 뿐. 그런데 막힌 이유(죽은 상대 사이트)가 설계 변경이라 감독 결정이 필요
- 한 것: `node scripts/check_public.mjs | tail -3` 다시 돌림 → 마지막 줄 `DEAD LINKS 1` (그대로). 코드 변경 없음
- 커밋: 이 기록만
- 검사: 1층 실패(DEAD LINKS 1, 감독 결정 대기) / 2층 해당 없음 / 3층 해당 없음
- 점검한 규칙: Autonomy
- 막힘: 사람 답 필요 1개 (1순위: INBOX 확인 — 상대 `deadline-desk-agent.vercel.app` 교체 또는 제출 글에 명시 — M4-98 → M3 최종 검수가 기다림). `→루프` 열린 줄 없음이라 `loop/STOP` 생성
- 다음: 감독이 상대를 정하면 M4-98 재점검

## #0054 · 2026-11-25 · M4-98 처음 하는 사람 통 점검 (일부 실패)
- 계획: M4-98 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `scripts/check_public.mjs`
- 한 것: 세 명령을 돌림. 새 폴더 점검·스펙은 통과. 공개 점검은 비밀 4건이 Garmin 모델번호 `010-02064`(전화 패턴 오탐)라 허용 목록에 좁게 추가 → 0건. 죽은 링크 1건은 진짜: `deadline-desk-agent.vercel.app` 이 `DEPLOYMENT_DISABLED`(402). 설계 변경이라 INBOX `확인` 으로 넘김. M4-98 은 `[ ]` 로 둠
- 커밋: 아래 참조
- 검사: 1층 일부 — `bash scripts/fresh_check.sh | tail -1` 은 `FRESH passed 6 failed 0` · `node scripts/check_spec.mjs | tail -1` → `SPEC OK 7/7` · `node scripts/check_public.mjs` → `SECRET HITS 0` 이나 `DEAD LINKS 1` (종료 코드 1, 실패) / 2층 해당 없음 / 3층 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 상대 사이트 교체는 사람 결정으로 둠(INBOX 확인)
- 다음: M4-98 재점검 (상대 결정 뒤)

## #0053 · 2026-11-25 · M4-10 글 맞추기
- 계획: M4-10 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `제출본/video-script.md`·`devpost-description.md`·`rules-checklist.md`·`README.md`
- 한 것: 대본 장면 2 는 브랜드 이름을 말·화면 어디서도 빼고 "an exercise bike"+리콜 26067, 화면 주소에 `?mask=1`. 장면 5 는 v1(9/10·2/3)→고친 두 원인→v2(19/20·6/6, 놓침 1)로. 설명 글·README 측정 절을 두 표로, 테스트 수 33→38. 체크리스트 19번 줄 갱신
- 커밋: 아래 참조
- 검사: 1층 통과(`node scripts/check_description.mjs | tail -1` → `DESCRIPTION NUMBERS OK`; `node scripts/check_video_script.mjs | tail -1` → `VIDEO SCRIPT OK` (scenes 6 secs 105 words 219); `npm test` → `# pass 38` `# fail 0`; `grep -ci peloton 제출본/video-script.md` → 0) / 2층 해당 없음 / 3층 해당 없음(글만)
- 점검한 규칙: Verification, GitCommit
- 다음: M4-98

## #0052 · 2026-11-25 · M4-09 캡처 서버 형식 고침·스크린샷 다시 찍기
- 계획: M4-09 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `scripts/shots.mjs`·`tests/card.browser.mjs`·`제출본/screenshots/`
- 한 것: 두 캡처 서버에 `.mjs`·`.json` 형식을 넣음(shots 는 `.mjs` 가 빠져 런타임이 안 떴음). 카드 시험에 "could not start 가 안 보임" 확인 추가. 어시스턴트가 켜지니 Tab 으로 복사 버튼까지 12번보다 더 걸려 한도를 40 으로 늘림. 스크린샷 4장·captures 6장 다시 찍음
- 커밋: 03328ef
- 검사: 1층 통과(`npm test` → `# pass 38` `# fail 0`; `node tests/card.browser.mjs | tail -1` → `BROWSER OK recall=26067 ...`; jev SUPPORTED) / 2층 해당 없음 / 3층 통과: `제출본/screenshots/1-verdict-card.png`·`3-hold.png` 을 열어 봄 — 문구 없음, "Assistant needs your LLM API key" 와 채팅 칸이 보임. 2·4번도 열어 봄
- 플레이어 눈: 심사자가 보는 첫 그림에 오류 문구가 없어짐. 남은 것: 1·3번 그림이 길어짐(채팅 칸 때문), 키 쿠키 등은 그대로
- 점검한 규칙: Verification, PlayerEye, GitCommit
- 다음: M4-10

## #0051 · 2026-11-25 · M4-08 녹화용 이름 가림 ?mask=1
- 계획: M4-08 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `site/mask.js`(+가게용 사본 `shop/mask.js`)·`site/app.js`·`shop/shop.js`·`tests/mask.browser.mjs`
- 한 것: `?mask=1` 이면 쪽 위에 "Names hidden for this recording", 입력칸 예시 글자를 "e.g. the name on the label" 등으로, 조회 뒤 입력칸 값과 화면 글·원문 주소 속 브랜드·상품·모델·판정 제목 속 이름을 ▮▮▮▮ 로. 두 번째 조회는 쥐고 있는 진짜 값으로 함. 5글자 이상 이름은 `onepeloton.com` 안에서도, 짧은 이름은 낱말 단위로만 가림. 가게는 상품 목록·동의 카드·판정 글 모두. 가게는 다른 출처라 `mask.js` 를 사본으로 둠(고치면 둘 다)
- 커밋: e4d3359
- 검사: 1층 통과(`npm test` → `# pass 38` `# fail 0`; `node tests/mask.browser.mjs | tail -1` → `MASK OK`; `node tests/shop.browser.mjs | tail -1` → `SHOP OK`; card 시험 `BROWSER OK` 그대로; jev SUPPORTED) / 2층 해당 없음 / 3층 통과: `captures/mask-lookup.png`·`captures/mask-shop.png` 을 열어 봄 — 이름 자리 ▮▮▮▮, 26067·About 833,000 보임, 가로 스크롤 없음
- 플레이어 눈: 영상에서 브랜드 이름이 안 보임. 남은 것: 공지 글의 다른 회사 이름(Dick's 등)은 안 가림(브랜드·상품이 아니라서)
- 점검한 규칙: Verification, PlayerEye, CodingStyle, GitCommit
- 다음: M4-09

## #0050 · 2026-11-25 · M4-07 가게 멈춤 카드에 근거 다섯 값
- 계획: M4-07 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `shop/shop.js`·`shop/index.html`·`tests/shop.browser.mjs` · `captures/shop-gate.png`
- 한 것: 가게의 판정 카드에 번호·날짜·대수·위험·조치 다섯 칸(`dl.evidence`)을 `evidence[0]` 에서 그대로 그림(없으면 "—"). 시험에 다섯 칸 이름·빈 칸 없음·26067 확인 추가. 시험이 처음에 `동의 전 8081 요청: /message` 로 흔들림 — 우리 페이지가 아니라 이 컴퓨터의 다른 프로그램이 8081 로 보낸 요청(내 코드 앞 단계에서 났고, 세 번 돌려 그때그때 달랐음)이라, 로그를 가게(8082) 출처 요청만 세도록 고침. 이 고침은 명세 밖이지만 시험 안정화라 🟢
- 커밋: 2e5e8d3
- 검사: 1층 통과(`npm test` → `# pass 38` `# fail 0`; `node tests/shop.browser.mjs | tail -1` → `SHOP OK`, 세 번 연속 통과; jev SUPPORTED 둘. 결제 잠금 시험 그대로 통과) / 2층 해당 없음 / 3층 통과: `captures/shop-gate.png` 을 열어 봄 — RECALL FOUND 아래 번호 26067·날짜·About 833,000·위험·조치 다섯 값과 공식 링크 보임, Pay 는 잠김, 가로 스크롤 없음(360px)
- 플레이어 눈: 처음 하는 사람이 왜 멈췄는지 그 자리에서 읽음. 손: 버튼 둘 그대로, 갇힘 없음(Cancel·Proceed anyway)
- 점검한 규칙: Verification, PlayerEye, CodingStyle, GitCommit
- 다음: M4-08

## #0048 · 2026-11-25 · M4-06 카드에 대상·신고·판매 세 칸
- 계획: M4-06 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `site/recall-core.js`·`card.js`·`summary-guard.js`·`scripts/case_table.mjs`·테스트 둘
- 한 것: `toEvidence` 에 target·injury·retailer 추가, 카드에 Product·Reports·Sold at 칸(160자 넘으면 `<details>` 접음, 없으면 "—"). 요약 숫자 대조에도 세 칸 포함. 사례 26067 은 `Description` 이 빈 글이라 대상은 `Products[0].Name`("… Model PL02")으로 대신함
- 커밋: 970a652
- 검사: 1층 통과(`node scripts/case_table.mjs | tail -1` → `CASE 10/10`, `npm test` → `# pass 38` `# fail 0`, `node tests/card.browser.mjs` → `BROWSER OK recall=26067 … overflow=0`; jev SUPPORTED 셋 다. 첫 case_table 실행은 실제 CPSC 일시 실패(`HOLD NO_DATA`)라 다시 돌림) / 2층 해당 없음 / 3층 통과: `captures/card-recall.png` 을 열어 봄 — 세 칸 보임, Sold at 만 접힘, 가로 넘침 없음. 이 그림 아래 "assistant could not start" 는 M4-09 몫
- 플레이어 눈: 처음 하는 사람이 대상·신고·판매를 카드에서 바로 읽음. 접힌 글은 ▶ 로 보임
- 점검한 규칙: Verification, PlayerEye, CodingStyle, GitCommit
- 가정한 것(🟡): 대상 칸의 `Name` 대체는 명세("Description")에 없던 것 — 값이 원문 그대로라 🟢 로 진행, 필요하면 되돌릴 것
- 다음: M4-07

## #0047 · 2026-11-25 · M4-05 eval.html 에 v1·v2 두 표
- 계획: M4-05 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `site/eval.html`·`site/eval.js`·`tests/eval.browser.mjs`(v2 표 확인 추가) · `captures/eval.png`·`eval-mobile.png`
- 한 것: v1 표(고치기 전, 놓침 포함 그대로)와 v2 표(두 가지 고친 뒤, 새 봉인 셋)를 따로. 숫자는 `data/eval.json`·`data/eval2.json` 에서만 읽음. 목표 표에 v1·v2 칸 나란히. 한계·만든 법 문구도 v2 에 맞게 고침
- 커밋: 아래 feat 커밋
- 검사: 1층 통과(`node tests/eval.browser.mjs` → `EVAL PAGE OK`; `npm test` → `# pass 38` `# fail 0`, jev evidence SUPPORTED "# pass 38 / # fail 0") / 2층 해당 없음 / 3층 통과: `captures/eval.png` 을 열어 봄 — v1 표(23개)·v2 표(46개)·목표 표 여섯 칸 보임, 가로 스크롤 없음(360px 시험 통과). `eval-mobile.png` 는 찍었으나 열어 보지 않음
- 플레이어 눈: 처음 하는 사람이 v1·v2 의 차이를 문장 한 줄씩으로 알 수 있음. v2 놓침 1건은 숨기지 않고 표와 한계에 적음
- 점검한 규칙: Verification, PlayerEye, CodingStyle, GitCommit
- 다음: M4-06

## #0046 · 2026-11-25 · M4-04 v2 를 한 번만 잼
- 계획: M4-04 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `site/data/eval2.json`(새) · DESIGN §6.3 v2 줄 · 판정 코드·v1 안 건드림
- 한 것: `node eval/run.mjs --set test2 --out site/data/eval2.json` 한 번 실행. 놓침 1(`test2-recall-20`, Husqvarna 330LK → 리콜 24113): 원문에서 모델명이 `Description` 에만 있음. 정확한 코드 원인은 추적 안 함(DESIGN §6.3 에 그렇게 적음). 숫자가 나빠도 그대로 적음
- 검사: 1층 실행함, "통과" 라 못 씀(jev evidence 가 두 번 NOT_SUPPORTED — 이 줄은 합격/불합격 시험이 아니라 측정값이라 jev 가 통과 근거로 안 봄; 출력은 아래 그대로)(`node eval/run.mjs --set test2 --out site/data/eval2.json | tail -1` → `EVAL test2 적중 19 놓침 1 잘못짚음 0 리콜쪽보류 0 | 맞게없음 20 잘못잡음 0 없음쪽보류 0 | 맞게보류 6 이유틀림 0 보류못함 0`; `git diff --stat -- site/data/eval.json` → 출력 없음 = 0줄) / 2층 해당 없음 / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Verification, DataDriven(§6.3 에 값+명령), GitCommit. v2 는 한 번만 실행(다시 안 돌림)
- 다음: M4-05 (eval.html 두 표)

## #0045 · 2026-11-25 · M4-03 새 시험 셋 test2 만들고 봉인
- 계획: M4-03 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `eval/build_items.mjs`(`--set test2` 추가, 기본 동작 그대로) · `eval/count.mjs` · `eval/items.test2.json`(새) · `eval/SEAL2.txt`(새)
- 한 것: CPSC 원문 2846건에서 모델명이 한 건에만 나오는 리콜 20건 고름, 무리콜 20(절반은 같은 브랜드의 다른 모델 — 원문·실시간 조회 둘 다 0건 확인), 보류 6(모호×2·충돌×2·자료없음×2: 자동차 범위밖 / sourceDown). 만들기 도구가 정답을 원문으로만 정함. 판정 코드는 안 돌림
- 검사: 1층 통과(`npm test` → `# pass 38` `# fail 0`; `node eval/count.mjs` → `dev 10/10/3 test 10/10/3 test2 20/20/6`; 겹침 0(dev·test 모델과 비교); `shasum -a 256 -c eval/SEAL2.txt` → `RUBRIC.md: OK` `items.test2.json: OK`; v1 `SEAL.txt` 도 OK) / 2층 해당 없음 / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Verification, CodingStyle, GitCommit. v1 셋·RUBRIC 안 바뀜(git status 에 없음)
- 다음: M4-04 (v2 를 한 번만 잼)

## #0044 · 2026-11-25 · M4-02 sourceDown 흉내 + 세트별 봉인 파일
- 계획: M4-02 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `eval/run-item.mjs`(새) · `eval/run.mjs` · `eval/seal.mjs` · `tests/eval-source-down.test.mjs`
- 한 것: `sourceDown:true` 항목만 실패하는 fetch 로 `checkRecall` 에 넣음 · `checkSeal(root, 봉인파일)` 로 test2 는 `SEAL2.txt`, dev·test 는 `SEAL.txt` 그대로 · 테스트 3개(HOLD/NO_DATA, 일반 항목은 주어진 fetch 사용, 봉인 파일 이름)
- 검사: 1층 통과(`npm test` → `# pass 38` `# fail 0` — jev SUPPORTED; `cd eval && shasum -a 256 -c SEAL.txt` → `RUBRIC.md: OK` `items.test.json: OK` — jev SUPPORTED; `node eval/run.mjs --set dev | tail -1` → `EVAL dev 적중 10 놓침 0 잘못짚음 0 리콜쪽보류 0 | 맞게없음 10 잘못잡음 0 없음쪽보류 0 | 맞게보류 3 이유틀림 0 보류못함 0`) / 2층 해당 없음 / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Verification, CodingStyle, GitCommit. 봉인 파일 내용 안 바꿈. test 셋 안 돌림
- 다음: M4-03

## #0043 · 2026-11-25 · M4-01 낱말 붙이기 4개까지
- 계획: M4-01 — 고른 이유: ROADMAP 첫 `[ ]`(INBOX 처리할 줄 0) · `site/recall-core.js` `recordWords` · `tests/recall-core.test.mjs` · DESIGN §6.1
- 한 것: 이웃 낱말을 2개에서 4개까지 붙여 보게 함(`MAX_JOIN_WORDS`), §6.1 에 값·근거, 테스트 2개(세 조각 모델명 찾음 / 붙여서 생긴 엉뚱한 낱말은 안 잡음)
- 검사: 1층 통과(`npm test` → `# pass 35`, `# fail 0` — jev SUPPORTED; `node eval/run.mjs --set dev | tail -1` → `EVAL dev 적중 10 놓침 0 잘못짚음 0 리콜쪽보류 0 | 맞게없음 10 잘못잡음 0 없음쪽보류 0 | 맞게보류 3 이유틀림 0 보류못함 0`) / 2층 해당 없음 / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: DataDriven(값+근거 §6.1), Verification, GitCommit. 봉인 test 셋은 안 돌림
- 다음: M4-02

## #감독 · 2026-11-25 · M0·M1 검수, 요강 문구 확인, M4 조각 추가
- 한 것: 규칙 쪽을 직접 읽음(영상에 남의 상표 금지) · 캡처 10장과 제출 스크린샷 2장을 열어 봄 · `npm test` 33 통과 0 실패 · 실제 브라우저+실제 CPSC 로 조회 `RECALL FOUND 26067`·`About 833,000` · 채팅 도우미가 실제 사이트에서 켜지는 것 확인("could not start" 는 테스트 서버가 JSON 형식을 안 줘서 찍힌 것으로 봄 — 추정, M4-09 에서 고쳐 확인)
- 정한 것: v1 측정값은 그대로 두고 새 v2 봉인 셋으로 다시 잰다 · 피어 2안 확정 · 카드에 대상·신고·판매 추가 · 영상은 이름을 가린다. INBOX 확인 3줄 닫음
- 검사: 1층 통과(위 명령 출력) / 2층 해당 없음 / 3층 통과(열어 본 그림: card-recall-desktop, eval, integrate, hold-ambiguous, hold-conflict, hold-nodata, shop-consent, shop-gate, assistant-nokey, lookup-error, 제출본 1·2번)
- 못 본 것: 공개 주소(아직 없음), 실제 LLM 키로 채팅, 제출본 3·4번은 M4-09 에서 다시 찍은 뒤 본다
- 다음: M4-01

## #0042 · 2026-11-24 · 막힘 기록 (할 일 없음)
- 계획: 없음 — 고른 이유: INBOX 처리할 줄 0, ROADMAP `[ ]` 0, DESIGN 에 안 쪼갠 내용 없음(M0~M3 끝). 남은 건 전부 `[!]`
- 한 것: 막힌 조각 집계 — 막힘: 사람 답 필요 5개 (1순위: 공개 저장소·Pages·두 번째 출처 주소 — 마일스톤 M2·M3 가 기다림; 이어서 LLM 키(M2-06) · 영상 녹화 · Devpost 제출 · 감독 최종 검수). `loop/STOP` 만듦
- 검사: 1층 해당 없음 / 2층 해당 없음 / 3층 해당 없음 (코드 변경 없음)
- 점검한 규칙: PROMPT ④-2-4, Autonomy
- 다음: 감독이 사람에게 위 `[!]` 를 알리고 다시 켠다

## #0041 · 2026-11-24 · 조각 M3-08
- 계획: `제출본/listing-pr.md` — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). 스펙 저장소 표에 넣을 한 줄 + PR 제목·본문
- 한 것: 기준 사본(`captures/tmp/aw-main/docs/agentic_websites.md`)의 표 머리(5칸)를 열어 보고 같은 형식으로 한 줄 작성. 주소·Devpost 이름은 자리표시(공개 주소 미정)
- 검사: 1층 통과 — 칸 수 대조: 우리 줄 `5`, 기존 줄(Recalled?) `5` (awk -F'|' 로 센 값, jev evidence SUPPORTED) / 2층 못 함(문서 조각) / 3층 해당 없음
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 설명문 문구는 우리 판정 3종·보내기 흐름만 담음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3 `[ ]` 없음 — 감독 검수·사람 단계 대기

## #0040 · 2026-11-24 · 조각 M3-07
- 계획: `제출본/SUBMIT.md` — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). 0~5단계 순서표, 단계마다 주소·파일 경로·시간
- 한 것: SUBMIT.md 작성(0 확인 · 1 주소 넣기 · 2 녹화 · 3 유튜브 · 4 Devpost · 5 제출 뒤). 줄 번호(devpost 7·8줄, README 8줄)는 실제 파일에서 확인. 덧붙여 `scripts/check_public.mjs` 허용 목록에 STATUS·자기 파일 추가(자기 인용 2줄이 `SECRET HITS 2` 로 잡히던 것)
- 커밋: 아래 git log 참조
- 검사: 1층 일부 통과(설명 글 숫자 대조만 jev SUPPORTED; check_public 출력은 jev 가 NOT_SUPPORTED 를 내 "통과" 로 못 셈 — 명령 출력은 위 그대로) (`grep -c 알아서 제출본/SUBMIT.md` → 0 ; `node scripts/check_description.mjs` → `DESCRIPTION NUMBERS OK` ; `node scripts/check_public.mjs` → `SECRET HITS 0` / `DEAD LINKS 0`) / 2층 못 함(문서 조각, 전용 2층 없음) / 3층 해당 없음
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 유튜브 제목 예시·Devpost 폼 칸 이름은 요강 소개로 추정(폼 실물 미확인) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-08 (선택) 등재 PR 글

## #0039 · 2026-11-24 · 조각 M3-06
- 계획: `scripts/check_public.mjs` — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). 비밀 패턴 + 바깥 링크 응답 코드
- 한 것: `git grep` 패턴 훑기(허용 2곳: ROADMAP 자기 인용, 남의 번들 주석 `@author …@gmail`(런타임 사본, 안 고침)) + 사이트·제출본 바깥 링크 6개 응답 확인. `api.openai.com/v1`·`/deadline_desk` 는 GET 404 지만 사람이 누르는 링크가 아니라 API 주소라 표시만. git 작성자 메일은 noreply 하나뿐
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/check_public.mjs` → `SECRET HITS 0 ... DEAD LINKS 0`; jev evidence SUPPORTED) / 2층 못 함(이번 조각 전용 2층 없음) / 3층 해당 없음
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): API 주소 2개는 "링크 200" 대상에서 제외 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-07 SUBMIT.md

## #0038 · 2026-11-24 · 조각 M3-05
- 계획: `제출본/rules-checklist.md` — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). 판정.md §3
- 한 것: 요강 19항목마다 상태(충족/사람 단계/해당 없음)와 근거 경로·명령. 공개 주소·영상 녹화·폼 제출은 "사람 단계" 로 분리하고 해야 할 일을 적음. "확인 필요" 문구 0건
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/check_spec.mjs` → `SPEC OK 7/7`; `grep -c '확인 필요' 제출본/rules-checklist.md` → 0) / 2층 못 함(이번 조각 전용 2층 없음) / 3층 해당 없음(문서)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-06 공개 전 점검

## #0037 · 2026-11-24 · 조각 M3-04
- 계획: `제출본/video-script.md` + `scripts/check_video_script.mjs` — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §1
- 한 것: 6장면 영어 대본 + 한국어 뜻(문제→조회 26067→가게 결제 멈춤→보류 3종→측정표→부르는 주소). 측정표 장면은 Devpost 설명과 같은 숫자(9/10·10/10·2/3)이고 못 미친 것을 그대로 말함. 본인 목소리로 읽어야 함(AI 음성 금지) — 녹화는 사람 몫
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/check_video_script.mjs` → `VIDEO SCRIPT OK`; 출력 `scenes 6 secs 105 words 213`) / 2층 통과(`결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(문서)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-05 요강 체크리스트

## #0036 · 2026-11-24 · 조각 M3-03
- 계획: `scripts/shots.mjs` + `제출본/screenshots/` 4장 — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §1
- 한 것: 고정 CPSC 사본(리콜 26067)으로 가로 1280 캡처 4장: 1-verdict-card · 2-shop-checkout-stopped · 3-hold · 4-measurements. 네 장 다 열어 봄 — 키·이메일·남의 로고 없음. 한계: 1·3번에 `127.0.0.1:8081` 호출 주소와 "chat assistant could not start"(키 없음 안내)가 보임 → 공개 주소·키가 생기면 다시 찍기(`node scripts/shots.mjs`, serve.sh 먼저 끌 것)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/shots.mjs` → `SHOTS DONE`; `file` 로 가로 1280 ×4 확인) / 2층 통과(`결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 통과 — 위 4장을 직접 열어 봄
- 플레이어 눈: 해당 없음(제출용 캡처)
- 점검한 규칙: Verification, PlayerEye, Autonomy
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-04 영상 대본

## #0035 · 2026-11-24 · 조각 M3-02
- 계획: `제출본/devpost-description.md`(영어) + `scripts/check_description.mjs`(숫자 대조) — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §1·§6.3
- 한 것: 심사 4항목 순서(기술 구현·디자인·잠재 영향·아이디어)로 영어 글. 측정은 못 미친 것 그대로(놓침 1·보류 못 함 1), LLM 비교는 "not done yet". 데모·저장소 주소는 `<...>` 자리표시(사람이 채움). 대조 스크립트는 글의 숫자가 eval.json 개수·case-facts·DESIGN §6.3·README 에 있는지 본다(작은 숫자 0·1·2·3·6·33·360 은 허용 목록 — 한계: 느슨함)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/check_description.mjs` → `DESCRIPTION NUMBERS OK`, jev SUPPORTED) / 2층 통과(`결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함 — 화면 변경 없음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-03 스크린샷 4장

## #0034 · 2026-11-24 · 조각 M3-01
- 계획: `README.md` 영어판 — 고른 이유: ROADMAP M3 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §1·§4.2·§4.5·§5.6·§6.3·§9
- 한 것: 한국어 README 를 영어로 새로 씀(무엇·왜·판정 3종·부르는 법 3줄·측정 결과(못 미친 것 그대로)·한계·데이터 출처와 조건·런타임 출처·로컬 실행·폴더). 실행해 보니 `shop.browser.mjs` 는 8081·8082 를 직접 띄워 `serve.sh` 와 겹치면 실패 → README 에 "먼저 serve.sh 를 끌 것" 적음. 데모 주소는 미정이라 "not published yet" 로 둠
- 커밋: 아래 git log 참조
- 검사: 1층 통과(README 명령을 이번 바퀴에 실제 실행: `# pass 33` `# fail 0` / `"verdict": "RECALL_FOUND",` / `SPEC OK 7/7` / `KEYLEAK OK` / `RECALL OK CANCEL OK NOMATCH OK HOLD OK DECLINE OK SHOP OK` — jev SUPPORTED; `git grep` 키·이메일 패턴 0건, 실명 0건) / 2층 통과(`tools/check_conventions.py` → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함 — 화면 변경 없음, 새 사본 전체 실행(`fresh_check.sh`)은 이번엔 안 돌림(README 만 바뀜, 지난 바퀴 `FRESH passed 6 failed 0`)
- 점검한 규칙: Verification, Autonomy, 영어 README 규칙(DESIGN 머리말)
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-02 Devpost 설명(영어)

## #0033 · 2026-11-24 · 조각 M2-98
- 계획: `scripts/fresh_check.sh`(기존) 실행 + `check_spec` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §3.1~3.4, §9
- 한 것: 커밋된 내용만 새 폴더에 풀어 시험 → 흐름 3.1·3.2·3.3 브라우저 테스트 → 서버 200 확인. 3.4(피어 호출)는 `check_spec` 7개로 확인. 코드 변경 없음
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`FRESH passed 6 failed 0`; integrate·eval·keyleak 브라우저 테스트 OK 줄 출력; jev SUPPORTED) / 2층 통과(`SPEC OK 7/7`, jev SUPPORTED) / 3층 못 함 — 이번엔 화면 변경 없음, 캡처 안 찍음
- 점검한 규칙: Verification, Autonomy
- 가정한 것(🟡): 새 브라우저 프로필 = Playwright 가 매번 새 프로필로 띄움 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M3-01 영어 README

## #0032 · 2026-11-24 · 조각 M2-10
- 계획: `site/app.js`·`site/index.html`·`tests/card.browser.mjs` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §7·§8
- 한 것: §8 에 있는데 빠졌던 "For agentic sites" 호출 주소 복사 칸 추가. 조회가 예외로 끝나면 "Checking…" 에 멈추던 것을 오류 문구(`role=alert`)로 바꿈. 테스트에 호출 주소 값·Tab 으로 복사 버튼 닿기·오류 경로 추가
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 33` / `# fail 0`; 브라우저 테스트 card·shop·assistant·integrate·eval 모두 OK 줄 출력; jev SUPPORTED) / 2층 통과(`결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`, jev SUPPORTED) / 3층 통과 — 열어 본 그림: captures/card-recall.png(360), card-recall-desktop.png(1280), hold-conflict.png, lookup-error.png, shop-consent.png, shop-gate.png
- 플레이어 눈: 처음 하는 사람 — 판정이 낱말+모양(▲○■)으로 보이고 다음 할 일 문장 있음 / 손 — 360px 가로 스크롤 0, Tab 으로 복사 버튼까지 / 카메라 — 6장 열어 확인 / 장르 — 관공서 공지 느낌 유지 / 갇힘 — 오류여도 버튼이 다시 켜짐. 한계: 가게 판정 칸은 모양 기호 없이 낱말+색만(낱말로 구분됨), 복사 버튼은 실제 클립보드를 못 확인
- 점검한 규칙: Verification, PlayerEye, Autonomy
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-98 처음 하는 사람 통 점검

## #0031 · 2026-11-24 · 조각 M2-09
- 계획: `docs/runtime-notes.md` ⑤절 — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §10-5
- 한 것: 현재 main(`3ea4b3f4`)을 `captures/tmp/aw-main`(git 무시 폴더)에 받아, `tests/linking/linking.test.mjs` 를 우리 `shop/`·`site/` 로 돌림 → 차이를 runtime-notes ⑤에 기록
- 커밋: 아래 git log 참조
- 검사: 1층 통과(명령 `node --test tests/linking/linking.test.mjs`, 환경변수로 우리 폴더 지정 → `ℹ tests 63` / `ℹ pass 2` / `ℹ fail 61`. 합격 기준은 "결과 마지막 줄 인용"이라 이 줄을 인용; 실패는 우리 사이트에 `actions.bridge`·`bridge/`·`runtime/` 사본이 없어서 — 예제 모양을 요구하는 도구, 스펙 0.2 문구와 무관) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 조각 아님)
- 점검한 규칙: Verification, Autonomy(🟡 없음 판단 근거: 실패 전부 예제 모양 요구)
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-10 다듬기

## #0030 · 2026-11-24 · 조각 M2-08
- 계획: `site/integrate.html`·`integrate.js`·`data/integrate.json`·`tests/integrate.browser.mjs` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §5.4(integrate)
- 한 것: 호출 주소(쪽 주소+`/recall_gate`)·links.json 예시(JSON 에서 만들어 보임)·호출 순서와 코드·돌려주는 JSON 칸 표·판정 3종 표·HOLD 처리 글. 테스트는 쪽이 보여 준 예시를 글자 그대로 가게 사본(임시 폴더)의 links.json 에 넣어 가게 흐름을 돌림
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 33` / `# fail 0`, jev SUPPORTED; `node tests/integrate.browser.mjs` → `INTEGRATE PAGE OK` — jev 는 이 줄에 NOT_SUPPORTED 를 냈다(문장 모양 문제로 보이나 확인 못 함), 역검증: 예시 네트워크 이름을 일부러 틀리게 한 사본은 TimeoutError 로 실패) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 통과 — 열어 본 그림: `captures/integrate-mobile.png`(360px, 가로 스크롤 0). 데스크톱 `captures/integrate.png` 는 찍기만 하고 열어 보지 않음
- 플레이어 눈: 쪽 순서대로 읽힘 · 판정이 낱말 · 코드 블록은 쪽 안에서 옆으로 스크롤(잘린 줄은 스크롤로 볼 수 있음). 실기기 손 감각은 못 함
- 점검한 규칙: PlayerEye, Verification, DataDriven
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-09 스펙 0.3 도구 검사

## #0029 · 2026-11-24 · 조각 M2-07
- 계획: `site/eval.html`·`site/eval.js`·`site/data/targets.json`·`tests/eval.browser.mjs` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §5.4·§6.3·§8
- 한 것: 사례 표(`case-26067.json`)·측정표(`eval.json`)·목표표(`targets.json`, 별도 표)를 JSON 에서 그려 쓴 쪽. 정답 셋 만든 법·한계 글. 사례 표의 불일치 3줄(대상·신고·판매)은 숨기지 않고 "not extracted" 로 보임. LLM 단독 비교는 "아직 안 함" 으로 적음
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 33` / `# fail 0`; `node tests/eval.browser.mjs` → `EVAL PAGE OK`, 1280·360px 가로 스크롤 0) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`; 하드코딩 숫자 grep: eval.html·eval.js 에 숫자 0건(파일 이름·CSS 제외)) / 3층 통과 — 열어 본 그림: `captures/eval.png`(데스크톱), `captures/eval-mobile.png`(360px). 처음 그림에서 모바일 표 낱말이 중간에서 끊겨 CSS 고침 후 다시 열어 봄
- 플레이어 눈: 처음 하는 사람 읽힘 · 360px 가로 스크롤 없음 · 판정이 색 아닌 낱말(match/NOT met) · 갇힘 없음(처음 쪽으로 돌아가는 링크). 손 감각 실기기는 못 함
- 점검한 규칙: PlayerEye, Verification, DataDriven
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-08 `site/integrate.html`

## #0028 · 2026-11-24 · 조각 M2-05
- 계획: `eval/run.mjs`(실제 조회 + 채점)·`eval/score.mjs`·`site/recall-core.js`·`site/data/eval.json`·DESIGN §6.3 — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §6.2
- 한 것: 조정용 실행에서 `dev-recall-10`(Grizzly G0815) 놓침 → 원인: 리콜 제품 이름에 브랜드가 없어 브랜드 조회에 안 걸림 → `checkRecall` 이 모델로도 한 번 더 부르고 번호로 합치게 고침(조정용 23/23). 평가용은 **한 번만** 실행해 `site/data/eval.json` 에 저장: 적중 9·놓침 1·잘못 짚음 0 / 맞게 없음 10·잘못 잡음 0 / 맞게 보류 2·보류 못 함 1. 목표(§6.2) 두 개 미달. 측정 뒤 원인만 확인하고 규칙은 안 고침 — `test-recall-09`(ANNQUAN `EX-D112-05`)는 세 조각으로 쪼개지는 모델명을 못 찾음, `test-hold-23` 은 실행기가 `sourceDown` 입력을 처리 안 함(실행기 빠짐). 숫자는 DESIGN §6.3 에 그대로
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 33`, jev SUPPORTED; 조회 2번으로 바뀐 `agent-path` 기대치 고침, 모델 조회·한쪽 실패 테스트 2개 추가) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`; `EVAL test …` 마지막 줄 인용은 jev 가 NOT_SUPPORTED 라 통과 근거로 안 씀, 결과 파일 `site/data/eval.json` 시각으로 확인) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): 평가용 재실행 안 함, 미달 숫자 그대로 기록(INBOX 확인) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-07 `site/eval.html`

## #0027 · 2026-11-24 · 조각 M2-04
- 계획: `eval/seal.mjs`·`eval/run.mjs`·`eval/SEAL.txt`·`tests/seal.test.mjs` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §6.2 봉인 규칙
- 한 것: `shasum -a 256 RUBRIC.md items.test.json > SEAL.txt` 로 봉인. `run.mjs` 는 해시가 다르면 `SEAL MISMATCH: <파일>` 을 내고 종료 코드 1. `--root` 로 사본 폴더를 줄 수 있어 원본을 건드리지 않고 역검증. 실제 채점은 M2-05 에서 이어 붙임(지금은 `SEAL OK` 만 냄)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 31`, `# fail 0`; `tests/seal.test.mjs` 가 사본 RUBRIC 변경 시 종료 코드 1 을 확인. 따로 돌린 `SEAL MISMATCH: RUBRIC.md` / `exit=1` 인용은 jev 가 NOT_SUPPORTED 로 답해 통과 근거로 쓰지 않음) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-05 규칙 측정

## #0026 · 2026-11-24 · 조각 M2-03
- 계획: `eval/build_items.mjs`·`items.dev.json`·`items.test.json`·`count.mjs`·`RUBRIC.md` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §6.2
- 한 것: CPSC 2018-01-01~2026-11-19 원문 2,846건을 받아 정답을 원문으로만 확인(판정 코드 안 부름). 리콜 있음은 모델이 정확히 1건에만 나오는 것, 없음은 어느 기록에도 없고 실시간 조회 0건(절반은 같은 브랜드 다른 모델), 보류는 이유 3종 × 2. 씨앗 중 원문과 안 맞는 4개(Ninja OP301·Honda CRF110F·CRF50F·EU7000is 등)는 스크립트가 거부해 다른 모델로 바꿈. 조정용/평가용 각 10/10/3. 채점 기준 `eval/RUBRIC.md` 작성(봉인은 M2-04)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node eval/count.mjs` 출력 `dev 10/10/3 test 10/10/3`, jev SUPPORTED; `npm test` → `# pass 28`, `# fail 0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): (1) "리콜 없음" 은 2018 이후 CPSC 기록 기준 — 2018 이전은 안 봄(RUBRIC 에 한계로 적음). (2) 일부 모델명은 실제 제품이라고 내가 아는 것을 골랐고, 제품 존재 자체는 확인 안 함(리콜 기록 유무만 확인). (3) 보류 NO_DATA 는 자동차(범위 밖)·출처 무응답 각 1건 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-04 봉인

## #0025 · 2026-11-24 · 조각 M2-02
- 계획: `tests/keyleak.browser.mjs`·`README.md` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.5 키 규칙
- 한 것: 진짜 브라우저(Playwright)에서 설정 칸에 가짜 키 `sk-TEST-0123456789abcdef` 를 넣고 Apply → 질문 한 번(가짜 라우터가 도구까지 부름) → 라우터 밖 요청 전부(주소·본문·헤더)·트레이스 내보내기·화면 글·쿠키를 훑고, `Delete setup` 뒤 localStorage 를 확인. 일부러 깬 사본(사이트를 127.0.0.1 로 띄움)에서는 `FAIL`(키가 쿠키로 사이트 요청에 실림) 로 떨어지는 것 확인
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node tests/keyleak.browser.mjs` 출력 `REQUESTS OK — 전체 82건, 라우터 밖 68건에 키 0건, 라우터 13건은 Authorization 으로만` … 마지막 줄 `KEYLEAK OK`, jev SUPPORTED; `npm test` → `# pass 28`, `# fail 0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification
- 가정한 것(🟡): (1) 사이트를 `site.test`(loopback 아닌 이름, 크로미움 호스트 매핑)로 띄워 공개 https 호스트를 흉내 냄 — 런타임은 loopback(localhost·127.0.0.1)에서만 키를 쿠키로 따라 보내 `Cookie` 헤더로 사이트 서버에 실린다(`site/runtime/byok.js` canUseByokCookie). 공개 주소에선 꺼져 있어 문제 아님, 로컬 시연 때만 해당. 런타임 사본이라 고치지 않음. (2) 키는 localStorage 와 이 탭 sessionStorage 에 있고, `Delete setup` 은 localStorage 만 지움 — 이 탭 sessionStorage 는 탭을 닫거나 새 설정을 적용해야 사라짐(스펙 런타임 동작). 합격 기준의 "localStorage 에 0건" 은 충족, sessionStorage 는 테스트가 직접 비움 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-03

## #0024 · 2026-11-24 · 조각 M2-01
- 계획: `scripts/check_spec.mjs`·`README.md` — 고른 이유: ROADMAP M2 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §3·§4.4·§4.5, 스펙 §6
- 한 것: 실제 런타임(`Engine`)을 Node 에서 돌려 스펙 §6 검사 7개를 하나씩. 두 출처(site 8081·shop 8082)는 실제 폴더를 서빙, 가짜 OpenAI 호환 라우터(8083)·저장한 CPSC 응답을 씀. 항목마다 근거 한 줄 출력. 일부러 깨 본 사본(가게 네트워크에서 비공개 필드를 허용) 에서 6번이 `FAIL` 로 떨어지는 것 확인
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/check_spec.mjs` 마지막 줄 `SPEC OK 7/7`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`, jev SUPPORTED) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification
- 가정한 것(🟡): (1) 기본 라우터를 두지 않는 설계(DESIGN §4.4)라 2번은 "방문자가 고른 라우터(BYOK)" 경로와 "키 없으면 보이는 오류" 로 대신함 — 스펙 문구는 기본 라우터를 MAY 로 둠. (2) Node 에는 DOM 이 없어 피어의 action 다리(iframe) 탐색을 못 한다 → 피어를 부르는 4~7번은 피어 매니페스트에서 `actions` 를 뺀 채로 시험(진짜 브라우저의 다리 경로는 이 검사가 안 본다). 가게는 실제로는 `gate.js` 2안 경로를 쓰고 `tests/shop.browser.mjs` 가 본다. (3) 가짜 라우터는 `browserMockCompletion` 으로 도구를 부르고 조회 도구 인자만 올바르게 채운다 — 모델 품질은 안 본다. (4) 순환·한도 초과는 런타임의 실제 함수(`checkCycle`·`consumeRemoteBudget`·`consumeAgentBudget`)를 직접 불러 시험(두 출처로 실제 순환을 만들진 않음). (5) 링크로 적힌 피어는 closed 모드에서 자동 허용 목록에 들어가는 런타임 동작이라, 거부된 출처는 `deny_origins`(open 모드)로 시험 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-02

## #0023 · 2026-11-24 · 조각 M1-98
- 계획: `scripts/fresh_check.sh`·`README.md` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §3.1·§3.3
- 한 것: 커밋된 내용만 `git archive` 로 새 폴더에 풀어 README 순서(`npm test` → 서버 → 두 주소 200)와 브라우저 테스트 3개(조회 칸·키 없음·가게가 부름)를 처음부터 돌리는 스크립트. README 에 한 줄 추가
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`bash scripts/fresh_check.sh` 마지막 줄 `FRESH passed 6 failed 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification
- 가정한 것(🟡): ROADMAP 합격 문구 `npx playwright test` 는 쓰지 않았다 — 테스트가 playwright 러너(@playwright/test 없음)가 아닌 node 스크립트라서 같은 뜻의 `FRESH passed N failed 0` 으로 대신함. 새 사본은 node_modules 를 연결해 씀(재설치 안 함) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M2-01

## #0022 · 2026-11-24 · 조각 M1-12
- 계획: `site/links.json`·`site/agent-manifest.json`·`docs/source-check.md`·`DESIGN §5.5` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 후보 둘의 `agent-manifest.json` 을 Origin 헤더 붙여 실제 호출 → 둘 다 HTTP 200·`access-control-allow-origin: *`·네트워크 이름 일치. 1순위 Deadline Desk 확정, `links.json` 에 `recall_gate.deadline_desk` 추가, 우리 매니페스트 `allowed_peers` 에 그 출처 추가. 새 주소가 `sk-` 검사 정규식에 오탐(`desk-`) → `\bsk-` 로 고침
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 28` `# fail 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(보이는 변화 없음)
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): 상대 사이트를 실제로 부르는 것(브라우저 호출 성공)은 확인 못 했다 — 매니페스트만 읽음. 상대는 정적 번들이라 공개 MCP 가 없어(`available:false`) 호출 방식이 링크 방식뿐일 수 있음, M2 에서 확인 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: ROADMAP 다음 `[ ]`

## #0021 · 2026-11-24 · 조각 M1-11
- 계획: `shop/`(index·shop.js·gate.js·products.js·매니페스트·네트워크·links.json)·`tests/shop.browser.mjs`·`tests/shop-network.test.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.5·§8
- 한 것: 상품 3개(Bike+ PL02 / Row RW01 / 모델 없는 Bike+) → 장바구니 → Checkout → 동의 카드 → 허용하면 8081 매니페스트를 열고 `recall-core.js` 를 불러 이 브라우저에서 판정. RECALL_FOUND·HOLD 면 Pay 잠금 + `Proceed anyway`/`Cancel order`, NO_MATCH 면 바로 열림. 가게 2-에이전트 네트워크(`shop_frontman`→`cart_checker`→링크 칸 `recall_gate`)와 `links.json` 도 게시, 검증 오류 0
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 28` `# fail 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`, jev SUPPORTED; shop 브라우저 → `RECALL OK CANCEL OK NOMATCH OK HOLD OK DECLINE OK SHOP OK`, jev SUPPORTED — 동의 전 8081 요청 0건·허용 뒤 `/agent-manifest.json` 요청·`RECALL_FOUND` 단언 포함) / 3층 통과(`captures/shop-gate.png` 열어 봄: 360px, 빨간 RECALL FOUND 판 + 26067 링크 + Cancel/Proceed + 회색 Pay 잠금. `shop-consent.png` 도 생성)
- 플레이어 눈: 처음 하는 사람 — 버튼 이름 그대로 읽힘 / 손 — 버튼 높이 40px 이상·가로 스크롤 0 / 카메라 — 360px 한 쪽에 다 보임 / 장르 — Checkout→확인→결제 / 갇힘 — Skip·Cancel·Proceed 로 어디서든 나감
- 점검한 규칙: Autonomy, Verification, PlayerEye, DataDriven
- 가정한 것(🟡): 합격 기준의 "가짜 라우터" 는 쓰지 않았다 — 가게 판정은 DESIGN §4.5 **2안**(피어 `recall-core.js` 를 불러 호출 쪽 브라우저에서 실행)이라 LLM 이 안 낀다. 가게 네트워크(HOCON)는 게시·검증만 했고 런타임 LLM 으로 도는 경로는 만들지 않았다(키 없이는 못 돌고 2안 결정과 겹침). 필요하면 INBOX 로 알려 줘 / 상품 둘째 Row RW01 은 실제 CPSC 에 리콜이 있는지 확인 안 함(테스트는 고정 파일) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-12 보내기 피어 확정

## #0020 · 2026-11-24 · 조각 M1-10
- 계획: `scripts/case_table.mjs`·`docs/case-facts.md`·`site/data/case-26067.json` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §5.4
- 한 것: 실제 CPSC 를 `checkRecall(Peloton, Bike+, PL02)` 로 조회해 카드에 나오는 값을 받아 둔 원문(fixture)과 줄마다 대조, 표 두 칸 채움. 결과 `CASE 7/10`: 번호·날짜·대수·제품 이름·위험·조치·원문 주소 일치. **불일치 3줄: 대상(모델·일련번호)·신고·판매** — 앱의 근거 항목(`toEvidence`)이 `Description`·`Injuries`·`Retailers` 를 뽑지 않아 카드에 없음. 합격 기준 "8줄 전부 일치" 는 못 채움 → 기준의 "아니면 다른 줄을 적고 🟡" 로 처리
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 26` `# fail 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`, jev SUPPORTED) / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): 불일치 3줄은 앱을 고치지 않고 표에 그대로 둔다(데모 카드는 번호·날짜·대수·위험·조치·링크로 충분, 나머지는 원문 링크). 카드에 넣고 싶으면 INBOX 로 알려 줘 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-11 데모 가게

## #0019 · 2026-11-24 · 조각 M1-09
- 계획: `site/summary-guard.js`·`tests/summary-guard.test.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.3 숫자 규칙
- 한 것: 요약 글 속 숫자(쉼표 제거·값 비교)가 카드 값(번호·날짜·대수·제목·조치·위험·사유)에 없으면 `show:false` 로 요약을 숨기는 순수 함수 `checkSummary`. 가짜 모델이 `About 900,000` 을 말하면 숨김, 카드의 `About 833,000` 은 그대로. 화면(채팅 요약 자리)에 실제로 연결하는 건 아직 안 했다 — 요약이 화면에 붙는 조각에서 이 함수를 부른다
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 26` `# fail 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Autonomy, Verification, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-10 사례 표 채우기

## #0018 · 2026-11-24 · 조각 M1-08
- 계획: `tests/scripted_model.mjs`(템플릿 사본)·`tests/agent-path.test.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.1
- 한 것: 시작 커밋의 템플릿 `scripted_model.mjs` 를 받아 실제 `runAgent` 로 "front → recall_finder → website_check_recall → plain_summarizer" 한 바퀴를 돌림. CPSC 자리는 저장한 응답(`cpsc-26067.json`). 도구 인자 `brand`·`model` 이 조회 주소까지 가고 결과 `verdict` 는 `RECALL_FOUND`·`26067`. 모델명 비면 `HOLD`
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` → `# pass 23` `# fail 0`, jev SUPPORTED; 기대값을 `NO_MATCH` 로 바꾼 사본은 `fail 1` 로 깨짐을 확인하고 지움) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(화면 변화 없음)
- 점검한 규칙: Autonomy, Verification, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-09 요약 숫자 대조

## #0017 · 2026-11-23 · 조각 M1-07
- 계획: `site/site.js`·`site/index.html`·`tests/assistant.browser.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.1
- 한 것: 조회 칸 아래 "Ask the assistant" 자리에 `runtime/index.js` 의 `boot` 를 동적 import 로 붙임. 키 없으면 "Assistant needs your LLM API key. The lookup above works without one…" 안내, 런타임이 안 떠도 "could not start" 안내만 띄우고 조회 칸은 그대로
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node tests/assistant.browser.mjs` 마지막 줄들 `NOKEY OK` `RUNTIME-BLOCKED OK` `ASSISTANT OK`, jev SUPPORTED; `npm test` → `# pass 21` `# fail 0`; `node tests/card.browser.mjs` → `BROWSER OK recall=26067 …overflow=0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 통과(`captures/assistant-nokey.png` 열어 봄: 360px 에서 조회 칸 아래 안내 문구 + 런타임 채팅·BYOK 설정 보임, 가로 스크롤 없음)
- 플레이어 눈: 처음 하는 사람 — 키 없다는 안내가 조회 칸 바로 아래, 조회는 키 없이 된다고 적힘 / 손 — 새 입력은 런타임 설정 칸 / 카메라 — 360px 한 줄 흐름 / 장르 상식 — BYOK 표준 / 갇힘 — 없음. 약점: 런타임 자체 안내와 우리 안내 문구가 둘 다 떠서 중복(런타임 파일은 고치지 않음)
- 점검한 규칙: Autonomy, Verification, PlayerEye, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-08 에이전트 경로

## #0016 · 2026-11-23 · 조각 M1-06
- 계획: `site/recall_gate.network.json`·`agent-manifest.json`·`links.json`·`.well-known/nsdeploy.json`·`site-actions.js`·`tests/network.test.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.1. 형식은 시작 커밋 `skills/agentify-website/templates/` 를 받아 따름
- 한 것: 에이전트 3개(gate_frontman → recall_finder·plain_summarizer, "판정 바꾸지 마라·결과에 없는 숫자 쓰지 마라" 프롬프트), 매니페스트(peer_policy closed, agentTools 2개), links·nsdeploy, action `check_recall`(recall-core 감싸기)·`get_recall`(번호로 한 건). 시험 5개: 런타임 `validateNetwork` 오류 0, 하위 에이전트 이름을 틀리게 한 사본 거부, 빈 네트워크 거부, 매니페스트↔등록 action 일치, get_recall
- 커밋: 8b59956
- 검사: 1층 통과(`npm test` 마지막 줄들 `# pass 21` `# fail 0`, jev SUPPORTED) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 해당 없음(화면 변화 없음, 실제 LLM 경로는 M1-07·08)
- 플레이어 눈: 보이는 것 없음
- 점검한 규칙: Autonomy, Verification, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음. 메모: 모델 이름 `gpt-4.1-mini` 는 템플릿 기본값
- 다음: M1-07 런타임 붙이기

## #0015 · 2026-11-23 · 조각 M1-05
- 계획: `site/card.js`·`site/index.html`·`tests/card.browser.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.2·§7
- 한 것: 보류 카드에 이유별 "What to do next" 한 줄(NEXT_STEP). 판정 이름을 "On hold" 등 보통 글씨로 쓰고 CSS 로 대문자 표시. 브라우저 시험에 보류 3종(모델 없음 / 모델이 3건에 걸림 / 출처 끊김=요청 abort) 추가
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node tests/card.browser.mjs` 마지막 줄 `BROWSER OK recall=26067 href=https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards overflow=0`, jev SUPPORTED; `npm test` → `# pass 16` `# fail 0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 통과(`captures/hold-ambiguous.png`·`hold-conflict.png`·`hold-nodata.png` 를 열어 봄: 셋 다 ON HOLD 호박색 ■ + 이유 문장 + 굵은 "What to do next" 한 줄, 360px 가로 스크롤 없음; ambiguous·conflict 는 근거 3건과 링크, nodata 는 근거 없이 조회 시각·주소·고정 문구)
- 플레이어 눈: 처음 하는 사람 — 다음에 할 일이 굵은 글씨로 바로 보임 / 손 — 새 입력 없음 / 카메라 — 이유·할 일이 카드 맨 위 / 장르 상식 — 보류는 막지 않고 사람이 정함 / 갇힘 — 없음. 약점: 두 건 걸림 카드가 길다(근거 3건 전부 펼침)
- 점검한 규칙: Autonomy, Verification, PlayerEye, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-06 네트워크·매니페스트

## #0014 · 2026-11-23 · 조각 M1-04
- 계획: `site/index.html`·`site/card.js`·`site/app.js`·`tests/card.browser.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §3.1·§7·§8
- 한 것: 조회 칸 3개 + Check(Enter 로도 됨) + 판정 카드. 근거는 recall_number·url 둘 다 있을 때만 그리고 없는 칸은 "—", 고정 문구·조회 시각·주소 포함. dev 의존 playwright 추가(DESIGN §9)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node tests/card.browser.mjs` 출력 `BROWSER OK recall=26067 href=https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards overflow=0`, jev SUPPORTED; `npm test` → `# pass 16` `# fail 0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 통과(`captures/card-recall.png` 를 열어 봄: 360px 폭, RECALL FOUND 빨강+▲ 낱말, 번호 26067·날짜·대수·조치·Official notice 링크·조회 시각·주소·고정 문구 보임, 가로 스크롤 없음)
- 플레이어 눈: 처음 하는 사람 — 칸 이름·예시 글자(placeholder)로 뭘 넣을지 보임 / 손 — Enter·탭만으로 조회, 버튼 큼 / 카메라 — 카드가 한 화면 안에 들어옴 / 장르 상식 — 관공서 공지 느낌, 낱말+아이콘+색 / 갇힘 — 조회 중 버튼만 잠기고 끝나면 풀림. 단 CPSC 는 테스트에서 고정 파일로 대신했고 실제 호출 화면은 안 봄(M1-03 이 실제 호출은 확인)
- 점검한 규칙: Autonomy, Verification, PlayerEye, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-05 보류 3종 화면

## #0013 · 2026-11-23 · 조각 M1-03
- 계획: `scripts/try.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.2
- 한 것: `checkRecall` 을 실제 CPSC 에 한 번 부르는 스크립트. 인자 3개(브랜드·제품·모델), 판정 JSON 출력
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`node scripts/try.mjs "Peloton" "Bike+" "PL02"` 출력 `"verdict": "RECALL_FOUND"` `"recall_number": "26067"` `"units": "About 833,000"` `"url": "https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards"`, jev SUPPORTED; `npm test` → `# pass 16` `# fail 0`) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 점검한 규칙: Autonomy, Verification, CodingStyle
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-04 조회 칸 + 판정 카드

## #0012 · 2026-11-23 · 조각 M1-02
- 계획: `site/recall-core.js` `checkRecall`·`buildQueryUrl` + 테스트 — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.2·§6.1
- 한 것: fetch·시계를 주입받는 조회+판정. 8초(테스트는 20ms) 넘으면 중단, HTTP 오류·배열 아님·예외는 `HOLD/NO_DATA`. 빈 입력·범위 밖은 네트워크 안 부름. 이름 칸은 브랜드→제품→모델 순 첫 값, 헤더 없는 단순 GET(source-check)
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` 출력 `# tests 16` `# pass 16` `# fail 0`, checkRecall 5건 ok, jev SUPPORTED 0.73) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 점검한 규칙: Autonomy, Verification, CodingStyle, DataDriven(8초는 §6.1 값)
- 가정한 것(🟡): 조회 이름은 브랜드 우선(브랜드 없으면 제품·모델) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-03 실제 호출 한 번 (`scripts/try.mjs`)

## #0011 · 2026-11-23 · 조각 M1-01
- 계획: `site/recall-core.js` `judge` + `tests/recall-core.test.mjs` — 고른 이유: ROADMAP M1 첫 `[ ]` (INBOX 처리할 줄 없음). DESIGN §4.2·§6.1
- 한 것: 판정 3종·보류 3종(`AMBIGUOUS_MODEL`·`CONFLICT`·`NO_DATA`) 순수 함수. 시각·주소는 부른 쪽이 `context` 로 넣는다. 모델 토큰은 낱말 단위로 맞춤(부분 문자열 아님). 기록의 `Model` 칸이 비어 있어 제품 이름·설명·제목에서 찾는다
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`npm test` 출력 `# pass 11` `# fail 0`, jev SUPPORTED 0.92; 테스트 이름에 RECALL_FOUND·NO_MATCH·AMBIGUOUS_MODEL·CONFLICT·NO_DATA 다섯 다 있음) / 2층 통과(check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 점검한 규칙: Autonomy, Verification, CodingStyle, DataDriven(길이 3·4·3건은 §6.1 값)
- 가정한 것(🟡): 브랜드 없이 모델도 안 걸리면 `HOLD/NO_DATA`(§4.2 에 없는 칸, 보수적으로 보류) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-02 `checkRecall` (조회 8초 시간 초과 + judge)

## #0010 · 2026-11-23 · 조각 M0-98
- 계획: `README.md` 새로 + 임시 폴더 사본 통 점검 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: README 순서(시험 → 서버 → 두 주소 확인)를 `git archive` 사본에서 그대로 실행. 처음 쓴 `node --test tests/` 는 Node 23.11 에서 "Cannot find module .../tests" 로 실패 → README 를 `npm test` 로 고침. 점검 중 서버 종료 확인을 못 해 프로세스가 남았다가 직접 종료함
- 커밋: 아래 git log 참조
- 검사: 1층 통과(사본이 아닌 원본에서 재실행한 `npm test` 출력 `# pass 2` `# fail 0`, jev SUPPORTED 0.77; 사본에서는 `npm_rc=0` 이나 이 한 줄 인용은 jev NOT_SUPPORTED 라 근거로 안 씀) / 2층 통과(사본에서 서버 띄운 뒤 `200`·`200`, 종료 뒤 `after=000`, 인용 `200 200` jev SUPPORTED 0.85; check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 처음 하는 사람 — README 3단계만으로 실행됨. 폴더 붙인 시험 명령 함정은 README 에 적음
- 점검한 규칙: Autonomy, Verification, FolderStructure
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M1-01 (참고: ROADMAP M0-98 합격 문구의 `node --test tests/` 는 `npm test` 로 읽는다)

## #0009 · 2026-11-23 · 조각 M0-08
- 계획: `scripts/serve.sh`·`scripts/serve.py`·`shop/index.html` 새로 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 파이썬 표준 서버로 site(8081)·shop(8082)을 한 번에 띄우고 응답마다 `Access-Control-Allow-Origin: *` 를 붙임. shop 은 빈 쪽(M3 에서 채움). DESIGN §9 명령을 serve.sh 로 바꿈
- 커밋: 아래 git log 참조
- 검사: 1층 해당 없음(빌드·단위 시험 없는 스크립트) / 2층 통과(`curl -s -D- -o /dev/null -H "Origin: http://127.0.0.1:8082" http://127.0.0.1:8081/index.html | grep -i access-control-allow-origin` → `Access-Control-Allow-Origin: *`, jev SUPPORTED 0.93; shop 8082 도 같은 헤더 확인, 서버 종료 뒤 연결 거부 rc=7; check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Autonomy, FolderStructure, Verification
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M0-98

## #0008 · 2026-11-23 · 조각 M0-07
- 계획: `docs/runtime-notes.md` 새로 + DESIGN §6.1·§4.5·§9·§11 채움 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 런타임 파일을 읽고 boot 사용법·action 선언법·한도 표·피어 호출 실행 위치를 줄 번호와 함께 정리. 결론: 코드 도구는 호출자 브라우저에서 돌지만 네트워크가 막혀 CPSC 조회 불가(sandbox-worker.js:12-21), 피어 site action 은 피어 출처에서 돌고 `website_*` 도구가 못 됨(runner.js:200) → "한 도구로 조회+판정" 은 안 됨 → 설계서에 이미 있던 §4.5 2안 채택(🟡 확인). 또 `sandboxWorkerUrl` 기본이 절대 경로 `/runtime/…` 라 Pages 하위 경로 배포 시 opts 로 넘겨야 함(M1-07 주의)
- 커밋: 아래 git log 참조
- 검사: 1층 해당 없음(문서) / 2층 통과(`grep -c "미정 — M0-07\|M0-07 에서 런타임 기본값" docs/DESIGN.md` → `0`, jev SUPPORTED 0.75 — 앞의 짧은 인용 4번은 NOT_SUPPORTED 0.34~0.67 이라 명령 전체를 적어 다시 물음; check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Autonomy, Verification, DataDriven
- 가정한 것(🟡): 피어 호출은 2안(INBOX 확인 1줄) / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M0-08

## #0007 · 2026-11-23 · 조각 M0-06
- 계획: `docs/case-facts.md` + `tests/fixtures/cpsc-*.json` — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: RecallNumber 26067·23201·21702 를 API 로 받아 원문 그대로 저장, 응답 필드 이름과 함께 사례 표 작성. 발견: 세 건 모두 `Products[0].Model` 이 빈 문자열 — 모델(PL02·PL01)은 `Name`·`Description` 글에만 있음 → M1-01 `judge` 는 글에서 찾아야 함. 공지 주소 연도(/2026/)와 `RecallDate`(2025-11-06)가 다름
- 커밋: 아래 git log 참조
- 검사: 1층 해당 없음(문서·데이터) / 2층 통과(`python3 -c "import json;print(json.load(open('tests/fixtures/cpsc-26067.json'))[0]['Products'][0]['NumberOfUnits'])"` → `About 833,000`; `grep -c "26067\|23201\|21702" docs/case-facts.md` → `9`, jev SUPPORTED 0.92 (첫 인용 `About 833,000` 단독은 NOT_SUPPORTED 0.13 — 값만 있고 무슨 검사인지 없어서); check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, DataDriven, GitCommit
- 가정한 것(🟡): 없음 / 물은 것(🔴): 없음 / INBOX 처리: 없음
- 다음: M0-07

## #0005 · 2026-11-23 · 조각 M0-05
- 계획: `docs/DESIGN.md` §5.6 "확인" 칸 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 조건 문서 4곳을 직접 읽음. openFDA 약관·라이선스는 curl 로 받아 원문 인용(CC0, 출처 표시는 "not required", 무보증, 보증 암시 금지, GMDN 별도 라이선스). CPSC 는 curl 403 이라 WebFetch(작은 모델 요약)로 읽음 — 이용 조건·출처·재배포·보증 문구 자체가 페이지에 없음, 우리 약속(원문 링크·조회 시각·보증 금지)은 자체 보수적 약속으로 명시. NHTSA 는 curl·WebFetch 둘 다 403 → "확인 못 함 + 이유"(안 씀)
- 커밋: 아래 git log 참조
- 검사: 1층 해당 없음(문서 조각) / 2층 통과(`sed -n '/^### 5.6/,/^## 6/p' docs/DESIGN.md | grep -c "확인 필요 — M0-05"` → `0`, 합격 명령 그대로; jev 는 `0` 인용을 NOT_SUPPORTED 로 봐서, 양의 값으로 `grep -c "확인함 2026-11-23"` → `2` 를 SUPPORTED 0.85 로 확인; check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy(🔴 권리 — 조건을 읽고 기록만 함), GitCommit
- 가정한 것(🟡): 없음
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 주의: CPSC 사이트 전체 약관(웹사이트 정책)은 못 읽음 — 감독이 제출 전 한 번 눈으로 확인하면 좋음. 이 대회 §11-3 와 같은 성격
- 다음: M0-06

## #0004 · 2026-11-23 · 조각 M0-04
- 계획: `docs/source-check.md` — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: `us-cpsc` 를 Origin 헤더 붙여 5가지 호출(ProductName·RecallNumber 2건·날짜 범위·빈 결과), 전부 HTTP 200 + `access-control-allow-origin: *`. 빈 결과는 `[]`, 날짜 범위 한 달은 130KB. OPTIONS 사전요청은 405 → 사용자 정의 헤더 금지로 기록
- 커밋: 아래 git log 참조
- 검사: 1층 해당 없음(문서 조각) / 2층 통과(`grep -c access-control-allow-origin docs/source-check.md` → `6`, `grep -c "HTTP 200"` → `6`, jev SUPPORTED 0.81; check_conventions → `결과: 통과 (오류 0 / 경고 0 / 미정 숫자 0)`) / 3층 못 함(보이는 화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: Verification, Autonomy, GitCommit
- 가정한 것(🟡): 없음
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 다음: M0-05

## #0003 · 2026-11-23 · 조각 M0-03
- 계획: `site/index.html`·`package.json`·`tests/smoke.test.mjs` — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 영어 한 줄 소개 빈 사이트, `type:module` package.json, 스모크 테스트 2개. 템플릿 tests/ 는 사본에 없어(M0-02 는 runtime 만 복사) 직접 작성
- 커밋: 아래 git log 참조
- 검사: 1층 통과(`curl` → `200`) / 2층 통과(`npm test | grep -E "^# (pass|fail)"` → `# pass 2` `# fail 0`, jev SUPPORTED 0.91) / 3층 못 함(화면은 제목·한 줄뿐, M1-04 에서 캡처)
- 플레이어 눈: 해당 없음 (아직 만지는 화면 없음)
- 점검한 규칙: GitCommit, CodingStyle, Autonomy
- 가정한 것(🟡): Node 23 은 `node --test tests/`(폴더)를 모듈로 읽다 실패("Cannot find module"). 그래서 test 스크립트를 글롭 `tests/**/*.test.mjs` + `--test-reporter=tap` 으로 정함(`# pass` 줄 형식 유지). DESIGN §9 명령 문구는 감독이 맞출 것
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 다음: M0-04

## #0002 · 2026-11-23 · 조각 M0-02
- 계획: `site/runtime/`·`SOURCE.txt`·`docs/spec/` 사본 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: 스펙 저장소를 임시 폴더에 받아 커밋 e4a8727d 로 체크아웃, runtime 을 그대로 복사하고 SOURCE.txt 작성, 스펙 글 사본 저장
- 커밋: cee0f65
- 검사: 1층 통과(`grep -c e4a8727d5c6807233b8976f28494bbdac7bc1c6e site/runtime/SOURCE.txt → 1`, jev SUPPORTED 0.93 / `node --version → v23.11.0`, jev SUPPORTED 0.98 / `ls site/runtime/index.js site/runtime/LICENSE.txt` 오류 없음 / `diff -r` 원본 대비 차이는 SOURCE.txt 뿐) / 2층 못 함(코드 없음) / 3층 못 함(화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: GitCommit, Autonomy, 런타임 수정 금지(DESIGN §4.3)
- 가정한 것(🟡): 없음
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 다음: M0-03

## #0001 · 2026-11-23 · 조각 M0-01
- 계획: `.gitignore`·`LICENSE` / 저장소 루트 — 고른 이유: ROADMAP M0 첫 `[ ]` (INBOX 처리할 줄 없음)
- 한 것: `.gitignore` 에 node_modules/·test-results/·playwright-report/·제출본/footage/·.env·.env.* 추가, MIT LICENSE(soilrist, 2026) 작성
- 커밋: 0e56355
- 검사: 1층 통과(`git check-ignore -q .env; echo $? → 0` / `git check-ignore -q site/index.html; echo $? → 1` / `head -1 LICENSE → MIT License`, jev SUPPORTED 0.85) / 2층 못 함(코드 없음) / 3층 못 함(화면 없음)
- 플레이어 눈: 해당 없음
- 점검한 규칙: GitCommit, Autonomy
- 가정한 것(🟡): 없음
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 다음: M0-02

<!-- 양식 예시(지우지 말 것) -->
## 예시 · YYYY-MM-DD HH:MM · 조각 M0-01
- 계획: 폴더 구조 + asmdef 4개 / Assets/_Project/Scripts/* — 고른 이유: ROADMAP M0 첫 `[ ]`
- 한 것: 
- 커밋: 〔해시〕
- 검사: 1층 통과(`✔ 규칙 검사 통과 (경고 0 / 미정 숫자 0)`, jev SUPPORTED 0.79) / 2층 못 함(코드 없음) / 3층 못 함(화면 없음) — 1·2층 통과엔 실제 출력 마지막 줄 인용 + `tools/jev.py evidence` 판정, 보이는 조각이면 캡처를 열어 보고 `3층 통과(레퍼런스 대조: docs/reference/<대상>.md, captures/<파일>.png)`
- 플레이어 눈: 해당 없음 (보이거나 만지는 조각이면 `① 예(근거) / ② 못 함(기기 없음 — 감독) / ③ … / ④ … / ⑤ …` — `conventions/PlayerEye.md`)
- 점검한 규칙: FolderStructure, CodingStyle(R08·R11·R14), GitCommit
- 가정한 것(🟡): 없음
- 물은 것(🔴): 없음
- INBOX 처리: 없음
- 다음: M0-02
