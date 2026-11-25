# 사례 사실 (M0-06, 2026-11-23 직접 호출)

출처: CPSC 리콜 API `https://www.saferproducts.gov/RestWebServices/Recall?format=json&RecallNumber=<번호>` (HTTP 200, 각 1건).
받은 원문 JSON: `tests/fixtures/cpsc-26067.json` · `cpsc-23201.json` · `cpsc-21702.json` (응답 그대로, 고치지 않음).
화면·영상에는 리콜 공지의 글만 쓴다. 사진·로고는 안 쓴다(DESIGN §11-3).

## 1. 리콜 26067 — 깊게 팔 사례 (DESIGN §5.4 표의 원문 칸)

| 항목 | 응답 필드 | 원문 값 | 우리 앱 값 (M1-10) | 판정 |
|---|---|---|---|---|
| 리콜 번호 | `RecallNumber` | `"26067"` | `26067` | 일치 |
| 날짜 | `RecallDate` | `"2025-11-06T00:00:00"` | `2025-11-06` | 일치 |
| 대수 | `Products[0].NumberOfUnits` | `"About 833,000"` | `About 833,000` | 일치 |
| 제품 이름 | `Products[0].Name` | `"Peloton Original Series Bike+ Model PL02"` | `Peloton Recalls Original Series Bike+ Exercise Bikes Due to Fall and Injury Hazards` | 일치 |
| 대상(모델·일련번호) | `Description` | 모델 번호 PL02, 일련번호가 글자 "T" 로 시작 (아래 주의 참조) | `Peloton Original Series Bike+ Model PL02` | 일치 |
| 위험 | `Hazards[0].Name` | "The bike's seat post assembly can break during use, posing fall and injury hazards to the user." | `The bike's seat post assembly can break during use, posing fall and injury hazards to the user.` | 일치 |
| 신고 | `Injuries[0].Name` | "three reports of the seat post breaking and detaching … including two reports of injuries due to a fall." | `Peloton has received three reports of the seat post breaking and detaching from the bike during use, including two reports of injuries due to a fall.` | 일치 |
| 조치 | `RemedyOptions[0].Option` / `Remedies[0].Name` | `Repair` — 사용 중지, 무료 수리(직접 다는 안장 기둥 무료 제공) | `Consumers should immediately stop using the recalled exercise bikes and contact Peloton for a free repair. Peloton is offering consumers a free seat post that can be self-installed.` | 일치 |
| 판매 | `Retailers[0].Name` | 2020년 1월 ~ 2025년 4월, 약 $2,495 | `Peloton and Dick's Sporting Goods stores nationwide and online at onepeloton.com, ebay.com, Amazon.com, and Dickssportinggoods.com from January 2020 through April 2025 for about $2,495.` | 일치 |
| 원문 주소 | `URL` | https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards | `https://www.cpsc.gov/Recalls/2026/Peloton-Recalls-Original-Series-Bike-Exercise-Bikes-Due-to-Fall-and-Injury-Hazards` | 일치 |

**주의 (판정 규칙에 영향):** `Products[0].Model` 은 **빈 문자열**이다. 모델 `PL02` 는 `Products[0].Name` 과 `Description` 글 속에만 있다. → `judge` 는 모델을 `Model` 필드가 아니라 `Name`·`Description` 글에서 찾아야 한다 (M1-01).
`RecallDate` 는 2025-11-06 인데 공지 주소는 `/Recalls/2026/` 이다(주소 연도 ≠ 날짜 연도) — 날짜는 항상 `RecallDate` 로.

## 2. 리콜 23201 — 같은 브랜드, 다른 모델 (보류 시연용)

| 필드 | 원문 값 |
|---|---|
| `RecallNumber` | `"23201"` |
| `RecallDate` | `"2023-05-11T00:00:00"` |
| `Products[0].Name` | `"Peloton Bikes Model PL01"` |
| `Products[0].Model` | `""` (빈 문자열) |
| `Products[0].NumberOfUnits` | `"About 2.2 million"` |
| `Hazards[0].Name` | 안장 기둥이 사용 중 부러질 수 있음(26067 과 같은 문장) |
| `RemedyOptions[0].Option` | `Repair` |
| `Retailers[0].Name` | 2018년 1월 ~ 2023년 5월, 약 $1,400 |

## 3. 리콜 21702 — 페달 (보류 시연용)

| 필드 | 원문 값 |
|---|---|
| `RecallNumber` | `"21702"` |
| `RecallDate` | `"2020-10-15T00:00:00"` |
| `Products[0].Name` | `"PR70P Clip-In Pedals fitted on Peloton bikes (sold between July 2013 and May 2016)"` |
| `Products[0].Model` | `""` (빈 문자열) |
| `Products[0].NumberOfUnits` | `"About 27,000 bikes (54,000 pedals)"` |
| `Hazards[0].Name` | 페달이 사용 중 부러져 베임 부상 |
| `RemedyOptions[0].Option` | `Replace` |

## 4. 모델 표기 정리 (보류 시연 근거)
- 세 건 모두 `Model` 필드는 비어 있다. 모델은 글 속에만: 26067 → `PL02`, 23201 → `PL01`, 21702 → 모델 번호 없음(`PR70P` 는 페달 부품 번호).
- "Peloton bike" 만 넣으면 `PL01`·`PL02`·페달 모두 걸릴 수 있어 `HOLD/AMBIGUOUS_MODEL` 이 된다는 DESIGN §5.4 계획은 이 원문과 맞는다.
