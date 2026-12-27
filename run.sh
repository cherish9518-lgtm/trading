#!/bin/sh
# 백테스트 한 번 실행: ./run.sh runs/<폴더이름>
set -e
cd "$(dirname "$0")"
[ -n "$1" ] || { echo "사용법: ./run.sh runs/<폴더이름>"; exit 2; }
.venv/bin/python -m backtest.runner "$1"
