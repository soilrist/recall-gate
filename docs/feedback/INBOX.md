# INBOX

> 형식·종류: `docs/conventions/InboxFormat.md` · **맨 위가 최우선 · 끝나면 즉시 삭제**
> `- [ ] <종류>(작성자, YYYY-MM-DD HH:MM) **요지.** 본문 … 검증: … / 삭제: …`

<!-- 여기 아래에 적는다 -->
- [ ] 확인(루프, 2026-11-23 14:00) **피어 호출은 2안으로 간다고 가정함.** 런타임을 읽어 보니 코드 도구는 네트워크가 막혀 CPSC 를 못 부르고, 피어의 site action 은 피어 출처에서 돌아 `website_*` 도구가 안 된다(`docs/runtime-notes.md` ④). 그래서 호출 사이트가 `recall-core.js` 를 자기 site action 으로 등록하는 2안(DESIGN §4.5). 다르게 하고 싶으면 알려 줘. 검증: DESIGN §9 줄 / 삭제: 감독 확인
- [ ] 확인(루프, 2026-11-24 #20) **사례 표 3줄(대상·신고·판매)은 앱이 안 뽑아 불일치로 둔다고 가정함.** `toEvidence` 가 `Description`·`Injuries`·`Retailers` 를 카드에 안 싣는다(7/10 일치). 카드에 넣고 싶으면 알려 줘. 검증: `node scripts/case_table.mjs | tail -1` / 삭제: 감독 확인
