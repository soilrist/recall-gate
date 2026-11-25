# INBOX

> 형식·종류: `docs/conventions/InboxFormat.md` · **맨 위가 최우선 · 끝나면 즉시 삭제**
> `- [ ] <종류>(작성자, YYYY-MM-DD HH:MM) **요지.** 본문 … 검증: … / 삭제: …`

<!-- 여기 아래에 적는다 -->
- [ ] 확인(루프, 2026-11-25 20:10) **가게 ↔ 다른 에이전트 연결 상대 `deadline-desk-agent.vercel.app` 이 죽어 있다.** `curl -i` → `HTTP/2 402`, `x-vercel-error: DEPLOYMENT_DISABLED`. `site/agent-manifest.json` `allowed_peers`·`site/links.json` 이 이 주소를 가리킨다. DESIGN 125행 2순위 Agent Atlas(`agent-atlas-phi.vercel.app`)는 쪽은 200 이나 `/.well-known/agent.json` 은 NOT_FOUND. 바꾸면 설계 변경이라 손대지 않음 — 감독이 상대를 정하거나 제출 글에 '상대 사이트가 내려감'을 적을지 정해 줘. 검증: `node scripts/check_public.mjs | tail -1` → `DEAD LINKS 0` / 삭제: 감독 결정 후
