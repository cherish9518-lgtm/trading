#!/bin/sh
# 새 실험 폴더 만들기: ./new.sh <이름>   (샘플을 복사해 runs/<이름> 을 만든다)
set -e
cd "$(dirname "$0")"
[ -n "$1" ] || { echo "사용법: ./new.sh <이름>   예: ./new.sh gap-up"; exit 2; }
case "$1" in *[!A-Za-z0-9_-]*) echo "이름은 영문·숫자·-·_ 만 쓸 수 있습니다."; exit 2;; esac
[ ! -e "runs/$1" ] || { echo "runs/$1 이 이미 있습니다."; exit 1; }
mkdir -p "runs/$1/code"
cp runs/sample-ma/config.json "runs/$1/config.json"
cp runs/sample-ma/code/signal_engine.py "runs/$1/code/signal_engine.py"
echo "만들었습니다: runs/$1"
echo "  규칙: runs/$1/code/signal_engine.py"
echo "  종목·기간: runs/$1/config.json"
echo "  실행: ./run.sh runs/$1"
