# 출처 확인 ① `us-cpsc` (M0-04, 2026-11-23 직접 호출)

모든 호출에 `-H 'Origin: http://127.0.0.1:8081'` 를 붙였다(브라우저 CORS 흉내). 기본 주소 `B=https://www.saferproducts.gov/RestWebServices/Recall`

| # | 호출 | 결과 | 첫 200바이트 |
|---|---|---|---|
| 1 | `curl "$B?format=json&ProductName=Peloton"` | HTTP 200, 0.44초, 7,698바이트, `access-control-allow-origin: *` | `[{"RecallID":10467,"RecallNumber":"26067","RecallDate":"2025-11-06T00:00:00","Description":"This recall involves Peloton Original Series Bike+ units, with model number PL02 and serial numbers beginnin` |
| 2 | `curl "$B?format=json&RecallNumber=26067"` | HTTP 200, 0.63초, 2,593바이트, `access-control-allow-origin: *` | 위와 같은 `RecallID 10467` 한 건 |
| 3 | `curl "$B?format=json&RecallDateStart=2026-10-01&RecallDateEnd=2026-10-31"` | HTTP 200, 0.53초, 130,376바이트, `access-control-allow-origin: *` | `[{"RecallID":11041,"RecallNumber":"27055","RecallDate":"2026-10-29T00:00:00","Description":"This recall involves Bodum 8-cup and 12-cup Bistro, Brazil, Caffettiera, Chambord, Crema, Java, Jesper, and ` |
| 4 | `curl "$B?format=json&ProductName=zzzznotaproduct"` (빈 결과) | HTTP 200, 0.43초, 2바이트, `access-control-allow-origin: *` | `[]` |
| 5 | `curl "$B?format=json&RecallNumber=23201"` | HTTP 200, 0.36초, 2,560바이트, `access-control-allow-origin: *` | `[{"RecallID":9621,"RecallNumber":"23201","RecallDate":"2023-05-11T00:00:00","Description":"This recall involves Peloton Bikes with model number PL01. The Peloton Bike measures 4 ft. long x 2 ft. wide,` |

## 읽은 것
- 모든 응답에 `access-control-allow-origin: *`, `access-control-allow-headers: Content-Type`, `access-control-allow-methods: POST, GET, PUT, DELETE, OPTIONS` → 브라우저에서 직접 `fetch` 가능(다른 출처 허용).
- 결과가 없으면 오류가 아니라 HTTP 200 + `[]` → 화면은 "결과 없음" 을 따로 처리해야 한다.
- 날짜 범위 조회는 한 달에 130KB 까지 커진다 → 데모는 `RecallNumber`·`ProductName` 위주, 날짜 범위는 좁게.
- 사용한 필드 이름: `RecallID`, `RecallNumber`, `RecallDate`, `Description` (나머지는 M0-06 에서 정리).
- 대안(DESIGN §5.3): 브라우저에서 막히면 `site/data/cpsc-snapshot.json` 사본 — 지금은 막히지 않아 필요 없음.
- 사전요청 `curl -X OPTIONS` (Origin + Access-Control-Request-Method: GET) → `HTTP/2 405`. 헤더를 안 붙인 단순 GET 은 사전요청이 필요 없으므로 문제 없다. **`fetch` 에 사용자 정의 헤더(`Authorization` 등)를 붙이지 않는다.**

# 출처 확인 ② 보내기 피어 후보 (M1-12, 2026-11-24 직접 호출)

모든 호출에 `-H 'Origin: http://127.0.0.1:8080'` 를 붙였다. 호출: `curl -s -D - -H "Origin: …" <주소>/agent-manifest.json`

| 순위 | 후보 | 결과 | 네트워크 이름 | 비고 |
|---|---|---|---|---|
| 1 | Deadline Desk `https://deadline-desk-agent.pages.dev/` | HTTP 200, `access-control-allow-origin: *`, application/json, 2,508바이트 | `deadline_desk` (front_man `deadline_desk_assistant`, `linking.exports[0].url` = `deadline_desk`) | 정적 번들, 공개 MCP 없음(`agent_mcp.available:false`) → 브라우저 링크 방식으로만 부른다 |

> 2026-11-25 옮김: Deadline Desk 가 `deadline-desk-agent.vercel.app`(402 DEPLOYMENT_DISABLED) 에서 `deadline-desk-agent.pages.dev` 로 옮겼다. 감독이 manifest 200·CORS `*`·network `deadline_desk`·front_man 그대로 확인. 위 표 1행은 새 주소 기준.
| 2 | Agent Atlas `https://agent-atlas-phi.vercel.app/` | HTTP 200, `access-control-allow-origin: *`, application/json, 2,464바이트 | `agent_atlas` (front_man `atlas_guide`) | 공개 MCP `/api/mcp` 있음 |

- 둘 다 되므로 1순위 Deadline Desk 를 확정. 상대 매니페스트의 `peer_policy.mode` 는 `closed`·`allowed_peers` 는 자기 출처뿐이라, 상대가 우리를 부르는 것은 허용 목록 밖이다. 우리가 상대를 부르는 쪽(보내기)만 쓴다. 이 부분은 브라우저에서 실제 호출해 본 것이 아니라 매니페스트만 읽은 것 — 실호출은 M2 에서 확인 필요.
