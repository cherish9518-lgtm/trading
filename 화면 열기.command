#!/bin/sh
# 파인더에서 두 번 누르면 화면이 열린다. (처음이면 설치부터 한다)
cd "$(dirname "$0")"
[ -x .venv/bin/python ] || ./setup.sh || { echo; echo "설치에 실패했습니다. 위 안내를 확인하세요."; read -r _; exit 1; }
./ui.sh
