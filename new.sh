#!/bin/sh
# 새 실험 만들기: ./new.sh <이름> "무엇을 시험하나 한 줄"
# 예: ./new.sh gap-up "전날보다 3% 넘게 뜬 날 사서 5일 보유"
set -e
cd "$(dirname "$0")"
[ -n "$1" ] || { echo '사용법: ./new.sh <이름> "무엇을 시험하나 한 줄"'; exit 2; }
case "$1" in *[!A-Za-z0-9_-]*) echo "이름은 영문·숫자·-·_ 만 쓸 수 있습니다."; exit 2;; esac
[ ! -e "runs/$1" ] || { echo "runs/$1 이 이미 있습니다."; exit 1; }
mkdir -p "runs/$1/code"
cp runs/sample-ma/config.json "runs/$1/config.json"
cp runs/sample-ma/code/signal_engine.py "runs/$1/code/signal_engine.py"
# 화면의 실험 목록에 제목으로 뜬다.
printf '%s\n' "${2:-$1}" > "runs/$1/user_prompt.txt"
echo "만들었습니다: runs/$1"
echo "  1) 규칙 쓰기      runs/$1/code/signal_engine.py"
echo "  2) 종목·기간 정하기  runs/$1/config.json"
echo "  3) 돌리기         ./run.sh $1"
