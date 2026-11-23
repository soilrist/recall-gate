#!/bin/sh
# 두 출처 로컬 서버 (site 8081 / shop 8082, CORS *). 내용은 serve.py.
exec python3 "$(dirname "$0")/serve.py"
