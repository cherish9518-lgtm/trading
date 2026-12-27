#!/bin/sh
# 처음 한 번만: 이 폴더 안에 가상환경을 만들고 필요한 것을 설치한다.
set -e
cd "$(dirname "$0")"

# Python 3.11 ~ 3.14 중 깔려 있는 것을 찾는다.
PY=""
for c in python3.13 python3.12 python3.11 python3.14 python3; do
  if command -v "$c" >/dev/null 2>&1 && \
     "$c" -c 'import sys; sys.exit(0 if (3,11) <= sys.version_info[:2] <= (3,14) else 1)' 2>/dev/null; then
    PY="$c"; break
  fi
done
if [ -z "$PY" ]; then
  echo "Python 3.11 ~ 3.14 가 필요합니다. (지금: $(python3 --version 2>&1))"
  echo "설치: brew install python@3.13"
  exit 1
fi
echo "사용할 Python: $($PY --version)"

"$PY" -m venv .venv
.venv/bin/pip install --quiet --upgrade pip
.venv/bin/pip install --quiet -r requirements.txt
echo "설치 끝."
echo "  터미널로 확인: ./run.sh runs/sample-ma"
echo "  화면으로 보기: ./ui.sh"
