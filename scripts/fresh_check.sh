#!/bin/sh
# 처음 하는 사람 통 점검: 커밋된 내용만 새 폴더에 받아 README 순서(시험 → 서버 → 200 확인)대로 돌리고,
# 흐름 3.1(조회 칸)·3.2(키 없음 안내)·3.3(가게가 부름) 브라우저 테스트를 처음부터 돌린다.
# 마지막 줄: `FRESH passed N failed M`. node_modules 는 새로 받지 않고 이 저장소 것을 연결한다(브라우저 파일 재사용).
set -u
SRC="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)" || exit 1
trap 'kill $SERVE_PID 2>/dev/null; rm -rf "$TMP"' EXIT
git -C "$SRC" archive HEAD | tar -x -C "$TMP" || exit 1
ln -s "$SRC/node_modules" "$TMP/node_modules" || exit 1
cd "$TMP" || exit 1
pass=0; fail=0
step() { name="$1"; shift; if "$@" >"$TMP/out.txt" 2>&1; then pass=$((pass+1)); echo "ok   $name"; else fail=$((fail+1)); echo "FAIL $name"; tail -5 "$TMP/out.txt"; fi; }
step "npm test" npm test
step "3.1 조회 칸 (card)" node tests/card.browser.mjs
step "3.2 키 없음 안내 (assistant)" node tests/assistant.browser.mjs
step "3.3 가게가 부름 (shop)" node tests/shop.browser.mjs
bash scripts/serve.sh >/dev/null 2>&1 & SERVE_PID=$!
sleep 2
code() { curl -s -o /dev/null -w "%{http_code}" "$1"; }
step "서버 8081 200" test "$(code http://127.0.0.1:8081/)" = 200
step "서버 8082 200" test "$(code http://127.0.0.1:8082/)" = 200
echo "FRESH passed $pass failed $fail"
[ "$fail" -eq 0 ]
