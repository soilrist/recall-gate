# Changelog

형식: [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) · 버전: [SemVer](https://semver.org/lang/ko/) · 규칙: `docs/conventions/Versioning.md`

## [Unreleased]

- 가게가 열린 위치(로컬/공개)에 따라 Recall Gate 주소를 고르고, `check_spec.mjs --base --shop` 공개 주소 검사를 더했다. README·제출 글에 실제 데모 주소를 넣었다.
- 제출 그림 마무리 — 측정표 그림에 v3·목표 표를 함께 담고, 보류 그림은 모델명만 가리고(`Bike+` 입력), eval.html 목표 표는 칸을 합쳐 폰 360px 안에 들어옴
- 제출 글·README·대본 맞춤 — 규칙은 회차 사이에만 바꿨다는 사실대로, v3(리콜 20/20) 추가, 다른 점 한 문단, 대본 가게·측정표 장면도 `?mask=1`
- `?mask=1` 빈틈 닫음 — "Sold at" 의 가게 이름·주소도 가리고, `eval.html?mask=1` 도 사례 표 이름을 가림
- eval.html 에 v3 측정표(새 시험 셋 test3, 한 번만 잼)와 목표표 v3 열 추가
- 영상 대본·설명 글·README 를 v1→고침→v2 측정에 맞추고, 대본 장면 2 에서 브랜드 이름을 뺌
- 녹화용 이름 가림 `?mask=1` (조회 쪽·가게) — 상품·브랜드 이름을 ▮▮▮▮ 로 바꾸고 번호·숫자는 그대로
### Added
- 영어 `README.md` — 무엇·왜·판정 3종·부르는 법·측정 결과·한계·데이터 출처·로컬 실행
- 규칙 측정 `eval/run.mjs`·`score.mjs` — 평가용 23개 결과 `site/data/eval.json` (적중 9·놓침 1·보류 못 함 1, 목표 미달 그대로)
- 측정용 정답 셋 `eval/`(조정용·평가용 각 23개)와 채점 기준 `RUBRIC.md`
- 처음부터 점검 스크립트 `scripts/fresh_check.sh` (새 사본에서 시험·브라우저·서버 200)
- 데모 가게 `shop/` — 상품 3개·장바구니·동의 카드·판정·결제 잠금 (`Proceed anyway`/`Cancel order`)
- 사례 26067 표를 실제 조회로 채움 (`scripts/case_table.mjs`, 7/10 일치)
- 리콜 판정 규칙 `judge` (조회 화면은 아직 없음)
- 조회 `checkRecall` — 8초 시간 초과, 오류는 보류로
- 에이전트 네트워크(3개)·매니페스트·`check_recall`/`get_recall` action (런타임 검증 통과)
- 판정 보류 카드 3종(모델 없음·두 건에 걸림·출처 끊김)에 이유와 "What to do next" 한 줄
### Changed
- 조회가 브랜드뿐 아니라 모델로도 한 번 더 CPSC 를 부름 (제품 이름에 브랜드가 없는 리콜 기록을 건지려고)
### Fixed
### Removed
### Balance
### Known Issues

## [0.0.1] - YYYY-MM-DD
### Added
- 리콜 판정 규칙 `judge` (조회 화면은 아직 없음)
- 프로젝트 골격, 루프 스타터 키트 설치
