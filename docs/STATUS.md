# STATUS — 바퀴 기록

> 루프의 기억. **최근 것이 위.** 1200줄 넘으면 감독이 `loop/ctl.sh tidy` 로 오래된 것부터 `docs/archive/STATUS-YYYY-MM-DD.md` 로 옮긴다.
> 한 바퀴 = 아래 형식 한 덩어리. 검사는 층마다 **통과 / 실패 / 못 함** 중 하나로 (못 한 걸 통과라 쓰지 않는다).
> **"지금 상태" 는 일지가 아니라 현황판** — 15줄 이내, 덧붙이지 말고 바뀐 줄만 고쳐 쓴다 (25줄을 넘으면 루프 커밋이 거절된다). 한 일은 아래 바퀴 기록에. 감독이 직접 한 일도 `## #감독 · 날짜 · 요지` 덩어리로 아래에.

## 지금 상태 (루프가 매 바퀴 고쳐 씀, 감독이 바로잡을 수 있음)
- 마일스톤: M0 뼈대·데이터 확인 — 2/9 조각
- 브랜치: develop
- 다음 조각: M0-03
- 막힌 것: 없음
- 사람만 할 수 있는 것(`[!] 사람:`): 없음
- 사람 답 기다리는 것: 🔴 0개 / 🟡 가정 0개
- 사람이 직접 해 본 마지막 마일스톤: 없음
- 감독이 눈으로 봐야 할 것(일꾼이 `못 함 — 감독` 으로 넘긴 칸): 없음

---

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
