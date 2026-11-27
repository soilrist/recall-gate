# SUBMIT — 제출 순서표 (사람용, 한국어)

마감: **2027-01-11(월) 08:00 PST = 한국시간 2027-01-12(화) 01:00.** 목표는 **2027-01-11(월) 밤 22:00 전에 끝내기.**
제출·계정·폼·결제·녹화는 사람이 한다. 파일은 전부 이 폴더(`제출본/`)에 있다. 총 걸리는 시간은 약 3시간(녹화 연습 포함).
영어 제출 글은 고치지 말고 그대로 붙여 넣는다. 요강 근거는 `rules-checklist.md`.

## 0단계 — 감독이 먼저 끝낸 것을 확인 (5분)
1. 공개 데모 주소와 가게 주소가 `docs/DESIGN.md` §9 에 적혀 있는지 본다. 없으면 여기서 멈추고 감독에게 말한다 (ROADMAP `[!] 감독` 줄).
2. 공개 주소 검사 명령 (터미널, 이 폴더에서):
   `node scripts/check_spec.mjs --base <데모 주소> --shop <가게 주소>` → 마지막 줄 `PUBLIC SPEC OK 3/3` 이어야 한다 (가짜 라우터가 필요한 나머지는 로컬 `node scripts/check_spec.mjs` → `SPEC OK 7/7`).
3. 공개 전 점검: `node scripts/check_public.mjs` → `SECRET HITS 0` 이어야 한다.
4. 공개 주소 링크 점검: `node scripts/check_public.mjs` 출력에 `DEAD LINKS 0` 도 있어야 한다.

## 1단계 — 주소를 글에 넣기 (10분)
1. (감독이 채움 — 데모 주소) `제출본/devpost-description.md` 7번째 줄을 확인만 한다.
2. 같은 파일 8번째 줄 `<REPOSITORY URL — filled in by the submitter>` 를 저장소 주소로 바꾼다.
3. (감독이 채움) `README.md` 8번째 줄 `Demo address` 를 확인만 한다.
4. 확인: `node scripts/check_description.mjs` 마지막 줄이 통과.
5. 바꾼 파일은 감독이 커밋·푸시한다 (사람은 파일만 고친다).

## 2단계 — 영상 녹화 (약 1시간 30분, 목표 2027-01-08 까지)
1. 대본: `제출본/video-script.md` (6장면, 105초, 2분 미만). 영어 `Say:` 줄을 **본인 목소리로 직접** 읽는다. AI 음성 금지, 음악 금지.
2. 화면: 브라우저 화면만. 데모 주소를 연다. 화면에 키·이메일·다른 탭이 보이면 안 된다.
3. 녹화 도구: 맥 기본 `Shift+Cmd+5` (화면 녹화).
4. 길이 확인: 1분 59초 아래. 넘으면 다시 찍는다.

## 3단계 — 유튜브 공개 업로드 (15분)
1. https://studio.youtube.com 에서 올린다.
2. 공개 설정을 **공개(Public)** 로 한다 (일부 공개 아님).
3. 제목: `Recall Gate — an agent network that checks official recalls before checkout`
4. 설명란에 데모 주소 한 줄. 업로드 후 주소를 복사해 둔다.
5. 로그아웃한 창에서 그 주소가 열리는지 확인.

## 4단계 — Devpost 제출 (40분)
1. https://cognizant-agenticweb.devpost.com/ 에서 가입(계정이 없으면)하고 대회에 **Register** 한다.
2. 제출 시작 → 프로젝트 이름 `Recall Gate`.
3. 한 줄 소개: `devpost-description.md` 의 `Tagline` 줄을 붙인다.
4. 본문: `제출본/devpost-description.md` 전체를 붙인다.
5. 스크린샷: `제출본/screenshots/` 4장을 올린다 — `1-verdict-card.png` · `2-shop-checkout-stopped.png` · `3-hold.png` · `4-measurements.png`.
6. 영상 주소: 3단계에서 복사한 유튜브 주소.
7. Try it out 링크: 데모 주소. 저장소 링크: 저장소 주소 (필수 아님).
8. 규칙 동의 칸에 체크하고 **Submit**.
9. 제출 후 "Submitted" 상태와 확인 메일이 왔는지 본다.

## 5단계 — 제출 뒤 (10분)
1. 제출한 페이지를 로그아웃 창에서 열어 영상·스크린샷·주소가 보이는지 확인.
2. 마감 전이면 고칠 수 있다. 고친 뒤 다시 저장.
3. 선택: 스펙 저장소 등재 PR 은 감독 몫 (`ROADMAP` M3-08).
4. 당첨되면 W-8BEN 세금 서류를 요구받을 수 있다 (`판정.md` §5). 원천징수 비율은 확인 필요.

## 막히면
- 주소가 없다 → 감독에게 (0단계 1).
- 영상 길이·소리 문제 → 2단계 다시.
- Devpost 가 영상 주소를 거절 → 공개 설정과 `youtube.com/watch?v=` 형태인지 확인.
