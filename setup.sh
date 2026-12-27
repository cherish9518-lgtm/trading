#!/bin/sh
# 처음 한 번만: 이 폴더 안에 가상환경을 만들고 필요한 것을 설치한다.
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements.txt
echo "설치 끝. 확인: ./run.sh runs/sample-ma"
