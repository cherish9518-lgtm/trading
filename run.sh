#!/bin/sh
# 실험 한 번 돌리기: ./run.sh runs/<이름>   (./run.sh <이름> 도 됨)
set -e
cd "$(dirname "$0")"
[ -n "$1" ] || { echo "사용법: ./run.sh runs/<이름>"; exit 2; }
[ -x .venv/bin/python ] || { echo "먼저 ./setup.sh 를 실행하세요."; exit 1; }
RUN="runs/${1#runs/}"; RUN="${RUN%/}"
[ -f "$RUN/config.json" ] || { echo "$RUN 이 없습니다. 새로 만들려면: ./new.sh ${RUN#runs/}"; exit 1; }
set -a; . ./vt.env; set +a
export VIBE_TRADING_HOME="$(pwd)/.vt"

echo "돌리는 중: $RUN ..."
# 엔진이 내놓는 긴 원본 출력은 파일로 남기고, 화면에는 요약만 보여 준다.
if .venv/bin/python -m backtest.runner "$RUN" > "$RUN/last_output.txt" 2>&1 \
   && [ -f "$RUN/artifacts/metrics.csv" ]; then
  echo '{"status": "success"}' > "$RUN/state.json"
  .venv/bin/python tools/summary.py "$RUN"
else
  echo '{"status": "failed"}' > "$RUN/state.json"
  echo "실패했습니다. 엔진이 남긴 마지막 말:"
  tail -5 "$RUN/last_output.txt"
  echo "전체 출력: $RUN/last_output.txt"
  exit 1
fi
