# Recall Gate

제품 리콜 여부를 CPSC 공개 자료로 조회해 근거와 함께 보여 주는 정적 웹사이트. (Cognizant Open Agentic Web 출품작, 만드는 중)

## 필요한 것
- Node 22 이상 (`node --version`)
- Python 3 (`python3 --version`)
- 빌드·`npm install` 은 필요 없다.

## 실행 순서
1. 시험: 이 폴더에서 `npm test` (또는 `node --test`) — 종료 코드 0 이면 통과. `node --test tests/` 처럼 폴더를 붙이면 Node 23 에서 실패한다.
2. 서버: `bash scripts/serve.sh` — 두 출처를 한 번에 띄운다 (끄기 Ctrl+C).
   - 사이트 http://127.0.0.1:8081
   - 가게 http://127.0.0.1:8082
3. 확인: 다른 터미널에서 `curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8081/` 과 `…:8082/` 가 둘 다 `200`.

4. 처음부터 한 번에 점검: `bash scripts/fresh_check.sh` — 커밋된 내용만 새 폴더에 받아 시험·브라우저 테스트·두 주소 200 을 돌리고 마지막 줄에 `FRESH passed N failed M` (브라우저 테스트는 `npm install` 로 받은 playwright 가 필요).

## 알아 둘 것
- `site/runtime/` 은 스펙 저장소 사본이다. 고치지 않는다.
- 주소는 `localhost` 가 아니라 `127.0.0.1` 로 쓴다 (두 출처가 서로 다른 출처여야 한다).
- 8081·8082 포트가 이미 쓰이면 서버가 시작되지 않는다. 쓰는 프로그램을 끄고 다시.
5. 스펙 §6 상호운용 검사 7개: `node scripts/check_spec.mjs` — 마지막 줄 `SPEC OK 7/7` (실제 런타임을 Node 에서 돌리고 항목마다 근거 한 줄을 출력).
6. 키 새는지 검사(브라우저): `node tests/keyleak.browser.mjs` — 마지막 줄 `KEYLEAK OK` (가짜 키 `sk-TEST-…` 를 설정 칸에 넣고 라우터 밖 요청·트레이스·쿠키·`Delete setup` 뒤 저장소를 훑음).
