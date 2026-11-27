# 요강 체크리스트 — 항목마다 근거 (확인 2026-11-24)

요강 근거: `판정.md` §3 (공식 Devpost 규칙·소개 페이지). 상태 말: **충족**(지금 파일·명령으로 확인됨) / **사람 단계**(주소·계정·녹화가 있어야 하는 것 — 해야 할 일과 파일을 적음). 둘 다 아닌 항목은 없다.

| # | 요강 항목 | 상태 | 근거 (파일·명령·주소) |
|---|---|---|---|
| 1 | 스펙 버전: 제출 기간 시작 시점의 `agentic-web` 을 따름 | 충족 | 커밋 `e4a8727d5c6807233b8976f28494bbdac7bc1c6e` — `site/runtime/SOURCE.txt`, `README.md`, `제출본/devpost-description.md` |
| 2 | 에이전트 네트워크를 설명하는 공개 `.json` | 충족 | `site/recall_gate.network.json`, `site/agent-manifest.json`, `site/links.json` |
| 3 | 브라우저에서 도는 `runtime` | 충족 | `site/runtime/` (그 커밋 사본, 수정 없음 — Apache-2.0 `site/runtime/LICENSE.txt`) |
| 4 | 사용자·에이전트가 쓰는 인터페이스 | 충족 | `site/index.html`(사람), `site/site-actions.js`·`site/integrate.html`(에이전트·가게 호출) |
| 5 | 1단계 스펙 적합 | 충족(로컬) | `node scripts/check_spec.mjs` → `SPEC OK 7/7` (STATUS #M2 인용). 공개 주소 판: `node scripts/check_spec.mjs --base <데모 주소> --shop <가게 주소>` → `PUBLIC SPEC OK 3/3` (재배포 뒤) |
| 6 | 다른 agentic 사이트와 호출 주고받기(가산) | 충족 | `shop/`(두 번째 출처 가게), 브라우저 시험 `KEYLEAK OK`, 설명 글 "Called from another origin" |
| 7 | 공개 URL | 사람 단계 | 사이트 올리기(Pages)는 감독 몫 → 주소를 `제출본/devpost-description.md` 의 `<DEMO URL …>` 칸과 `README.md` "Demo address" 에 넣는다. 순서는 M3-07 `제출본/SUBMIT.md` |
| 8 | 영문 텍스트 설명 | 충족 | `제출본/devpost-description.md` — `node scripts/check_description.mjs` 로 숫자 대조 |
| 9 | 영어 아닌 자료는 영어 번역 동봉 | 충족 | 제출 자료(설명·README·영상 대본 `Say:`)가 전부 영어. 한국어는 내부 문서(`판정.md`·`docs/`)뿐이고 제출하지 않는다 |
| 10 | 스크린샷 1장 이상 | 충족 | `제출본/screenshots/` 4장: `1-verdict-card.png` · `2-shop-checkout-stopped.png` · `3-hold.png` · `4-measurements.png` |
| 11 | YouTube 공개 영상 2분 미만 | 사람 단계 | 대본 `제출본/video-script.md` — 6장면 105초(`node scripts/check_video_script.mjs` → `VIDEO SCRIPT OK`, 상한 110초). 녹화·업로드(공개 설정)는 사람 |
| 12 | 영상: 본인 설명, AI 생성 영상 아님 | 사람 단계 | 대본 머리말에 "본인 목소리로 직접, AI 음성 금지" 명시. 녹화는 사람이 본인 목소리로 |
| 13 | 영상: 브라우저 실행 화면 | 충족(대본) | 대본 각 장면 `Screen:` 줄이 브라우저 화면만 지정 |
| 14 | 제3자 상표·음악 금지 | 충족 | 대본에 음악 없음 명시. 사이트는 이미지·로고·음악·추적 스크립트 없음(DESIGN §7, 설명 글 "Design"). `grep -rniE 'music\|logo\|trademark' site/*.html site/*.js site/*.json` 결과 0줄 |
| 15 | 저장소 링크·레포 PR | 해당 없음(필수 아님) | 선택 등재는 M3-08. 설명 글 `<REPOSITORY URL …>` 칸은 저장소 공개 후 감독이 채움 |
| 16 | Otari 쓰면 계정 이메일·피드백 | 해당 없음 | 쓰지 않음 — `grep -rni otari site 제출본/devpost-description.md README.md` 0줄 |
| 17 | AI 코딩 허용 여부 | 충족 | AI 코딩 금지 조항 없음(`판정.md` §5). 영상 설명만 본인 |
| 18 | 비밀키·실명·이메일 없음 | 충족(M3-06 에서 전체 훑기) | M3-06 의 `git grep` 으로 재확인 |
| 19 | 주의: 못 미친 측정을 숨기지 않음 | 충족 | 설명 글 "Measured accuracy" 가 v1 9/10 · 10/10 · 2/3 과 목표 미달, v2 19/20 · 20/20 · 6/6 과 남은 놓침 1건을 그대로 씀 (`site/data/eval.json`·`eval2.json`) |

## 사람 단계 요약 (3개)
1. 공개 주소 발급 → 7번 칸 채움 → 5번 공개 판 검사
2. 영상 녹화·YouTube 공개 업로드 (11·12번)
3. Devpost 폼 입력·제출 (사람 전용)
