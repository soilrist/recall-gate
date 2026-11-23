# 런타임 읽기 메모 (M0-07)

대상: `site/runtime/` = 커밋 `e4a8727d…` 사본. 줄 번호는 이 사본 기준 (2026-11-23 확인). 읽은 파일: README.md · actions.js · remote.js · sandbox.js · index.js · engine.js · runner.js · sandbox-worker.js · action-transport.js · discovered-actions.js.

## ① `boot()` 쓰는 법
- `import { boot } from "./runtime/index.js"` → `boot("#app", opts)` (index.js:20). 반환 `{ engine, trace, actions: { register, refreshHostForms } }` (index.js:90-97).
- `opts`: `originUrl`(기본 `location.origin`, :47) · `sandboxWorkerUrl`(기본 `/runtime/sandbox-worker.js`, :51 — **절대 경로라 Pages 하위 경로에 올리면 `opts` 로 바꿔야 함**) · `byokKey`·`router`·`model`(:52-54) · `runner`(:58).
- 키·라우터·모델은 URL 에서 읽지 않는다 (:26-44). `?key=` 는 주소창에서 지운다 (:36-40). → DESIGN §4.4 와 같은 방향.
- 먼저 `engine.loadTop()` 이 `agent-manifest.json` 을 읽고(:59) 네트워크를 검증한다. 검증 오류면 실행 거부 (engine.js:200-203).
- 매니페스트 `deployment.mode` 가 `static` 이 아니고 `?runner=langchain` 일 때만 LangChain 경로 (:60-63).

## ② site action 선언법
- 반환된 `actions.register(definition)` 으로 등록 (index.js:91-95 → actions.js:69-83).
- `definition` 필드 (actions.js:70): `name`(영문자로 시작, 80자 이하) · `description` · `inputSchema`(type object, `additionalProperties:false` 필수 — :27) · `outputSchema`(선택) · `effect`(`read`/`write`/`irreversible`, 기본 write) · `availability`(`local-only`/`bridge`/`top-level`, 기본 local-only) · `callerOrigins`(정확한 출처 또는 `*`) · `timeoutMs`(100–300000, 기본 180000) · `execute(args,{requestId,signal})`.
- 스키마는 제한된 부분집합만: `type properties required additionalProperties items enum minimum maximum minLength maxLength minItems maxItems format(date·email만) title description default` 와 `x-*` (actions.js:15-21). 그 밖은 등록 때 오류.
- 입력·결과는 64KB 이하 JSON (actions.js:4-6). 같은 이름 중복 등록 오류 (:79).
- **모델 도구가 되려면**: 매니페스트 `actions.agentTools` 에 이름이 있고 `availability==="local-only"` 이고, `effect==="irreversible"` 이면 확인 창 함수가 있어야 한다 (runner.js:198-203, 실행 때 다시 검사 :345-350). 도구 이름은 `website_<name>`. `read`·`write` 는 묻지 않고 실행, `irreversible` 만 확인 (runner.js:352-355).
- 도구가 아닌 쪽: 에이전트가 CRUSE 화면으로 "제안"만 하고 사람이 눌러야 실행 (actions.js:62-65).

## ③ 실행 한도 기본값
| 한도 | 값 | 위치 |
|---|---|---|
| 한 질의에서 다른 사이트(피어) 호출 수 | 4 | engine.js:508 |
| 같은 피어 호출 수 | 1 | engine.js:509 |
| 한 질의 에이전트 호출 수 | 24 | engine.js:511 |
| 한 질의 전체 시간 | 90초 | engine.js:512, runner.js:77 |
| 에이전트 한 번의 단계 수 | `max_steps` 또는 12 | runner.js:538 |
| 도구 동시 실행 | 4 | runner.js:275 |
| 피어 깊이 | 5 | remote.js:29 (+ 순환 검사 :47-53) |
| 코드 도구 시간 | 15초 | sandbox.js:63 |
| site action 시간 | 180초 (최대 300초) | actions.js:70, :74 |
| action 입출력 크기 | 64KB | actions.js:6 |
| 원격 action 다리 연결 | 10초 (사용자가 연 창은 120초) | action-transport.js:101 |

## ④ 피어로 불렸을 때 어디서 도는가 — 답: **둘 다 "검색+판정을 한 도구로" 는 안 됨**
- 피어 네트워크는 호출자 브라우저에서 돈다 (remote.js:1-4: "the caller's browser runs the peer's published files"). 매니페스트·HOCON·코드 묶음을 가져와 컴파일 (engine.js:395-413).
- **코드 도구(coded tool)**: 호출자 브라우저의 샌드박스 워커에서 돈다 (runner.js:371, sandbox.js:35). 그러나 워커는 **네트워크가 막혀 있다** — `fetch`·XHR·WebSocket 차단 (sandbox-worker.js:12-21), `import` 금지 (sandbox.js:107-113), 모듈 하나 자기완결. → CPSC 조회(`fetch`)는 못 한다. **`judge(input, records)` 같은 순수 함수는 가능.** 단 `records` 를 에이전트(LLM)가 인자로 넘겨야 하므로 조회 결과를 모델이 옮겨 적게 된다 — 근거 숫자 신뢰가 깨진다.
- **피어의 site action**: 호출자 쪽에서는 피어 출처의 "다리 페이지"(iframe/팝업)를 통해 **피어 출처에서** 실행된다 (action-transport.js:136-170). 호출자 브라우저에서 도는 게 아니다. 읽기(`read`·`bridge`)는 확인 없이, 쓰기는 피어 출처 창에서 승인 (:166). 피어가 내놓으려면 `availability` 가 `local-only` 가 아니고 `callerOrigins` 에 호출자가 있어야 한다 (:195). **그러나 모델 도구 `website_*` 는 `local-only` 만** (runner.js:200, :348) → 피어 action 은 도구가 아니라 CRUSE "제안"으로만 나온다. 피어 에이전트가 스스로 부를 수 없다.
- **REST 도구(toolbox)**: 호스트가 `fetch` 하지만 URL 이 HOCON 에 고정이라 모델이 질의어를 못 넣는다 (runner.js:585-596). 조회에 못 쓴다.
- **정리**: 피어로 불린 Recall Gate 는 (a) 순수 판정만 코드 도구로 싣거나 (b) 호출자가 `recall-core.js` 를 자기 site action 으로 등록 (DESIGN §4.5 2안 — 호출자 자기 네트워크 `agentTools` 에 `local-only` 로 올리면 `website_*` 도구가 되어 조회 + 판정이 호출자 브라우저에서 돈다). 조회가 필요하므로 **2안 채택**. (a) 는 보조(판정 규칙을 호출자가 그대로 쓰게 하는 용도)로만 둔다.

## ⑤ 스펙 0.3 도구로 돌려 본 결과 (M2-09, 2026-11-24)
- 대상: 현재 main `3ea4b3f4…`(2026-11-23) 의 `tests/linking/linking.test.mjs`(Node). 우리 가게 `shop/`·Recall Gate `site/` 를 그 도구의 사이트 자리(`LINKING_GUESTHOUSE`·`LINKING_PIZZA`·`LINKING_TOURS`)에 꽂아 실행. 명령: `LINKING_GUESTHOUSE=shop LINKING_PIZZA=site LINKING_TOURS=site node --test tests/linking/linking.test.mjs`
- 결과: `ℹ tests 63` / `ℹ pass 2` / `ℹ fail 61`. 통과 2건은 L8 의 "테스트용 사이트" 검사(우리 사이트 아님).
- 실패 이유 (글자 그대로 센 것): `has no actions.bridge, so other sites cannot call it.` 34건 · `does not call http://127.0.0.1:8080/tidewhistle_guesthouse.` 16건(도구가 정해 둔 예제 주소를 우리 사이트가 부르지 않음) · `shop/bridge/agent-manifest.json` 없음 8건 · `shop/runtime` 없음 1건 · 응답 못 받음 2건.
- 읽는 법: 이 도구는 스펙 문서의 규칙이 아니라 **저장소 예제 3개(게스트하우스·투어·피자)의 모양**(`bridge/`·`actions.bridge`·`runtime/` 사본)을 전제로 쓴 검사다. 스펙 본문(0.3)에서 `bridge` 는 "허용되는 방식 중 하나"로만 나온다(`docs/worldwide_agentic_web_mvp_spec.md` 127·456줄). 우리는 §4.5 2안(호출자가 자기 네트워크에 도구로 올림 — 다리 안 씀)이라 이 모양과 일부러 다르다.
- 0.2 문구와 관계 있는 실패: 없음(위 이유 전부 도구가 예제 모양을 요구하는 것). 그래서 🟡 확인은 만들지 않는다. 우리 쪽 링크 동작은 `tests/network.test.mjs`·`tests/agent-path.test.mjs`·`tests/integrate.browser.mjs` 가 따로 확인한다.
- 못 한 것: 이 도구의 Chrome 검사(`chrome/run_linking_check.mjs`)는 같은 예제 모양 전제라 돌리지 않았다.
