#!/bin/sh
# 웹 화면 열기: ./ui.sh        (끄기: Ctrl+C)
# 처음 한 번은 화면을 받아서 빌드하느라 1~2분 걸린다.
set -e
cd "$(dirname "$0")"
ROOT=$(pwd)
PORT=${PORT:-8000}

[ -x .venv/bin/python ] || { echo "먼저 ./setup.sh 를 실행하세요."; exit 1; }

# 화면은 설치된 엔진과 같은 버전의 소스에 내 양식(ui/)을 입혀서 만든다.
# 버전이나 ui/ 내용이 바뀌면 다음 실행 때 알아서 다시 만든다.
VER=$(sed -n 's/^vibe-trading-ai==//p' requirements.txt)
SRC=.vendor/Vibe-Trading
STAMP="$VER-$(.venv/bin/python ui/apply.py --hash)"
if [ "$(cat .vendor/built-version 2>/dev/null)" != "$STAMP" ]; then
  command -v git >/dev/null 2>&1 || { echo "git 이 필요합니다."; exit 1; }
  command -v npm >/dev/null 2>&1 || { echo "Node.js 가 필요합니다. 설치: brew install node"; exit 1; }
  echo "화면 준비 중 (v$VER) ..."
  mkdir -p .vendor
  if [ "$(cat .vendor/source-version 2>/dev/null)" != "$VER" ]; then
    if [ -d "$SRC" ]; then mv "$SRC" ".vendor/old-$$"; fi
    git -c advice.detachedHead=false clone --quiet --depth 1 --branch "v$VER" https://github.com/HKUDS/Vibe-Trading "$SRC"
    (cd "$SRC/frontend" && npm ci --no-audit --no-fund --silent)
    echo "$VER" > .vendor/source-version
  fi
  .venv/bin/python ui/apply.py "$SRC"
  (cd "$SRC/frontend" && npm run build --silent)
  echo "$STAMP" > .vendor/built-version
fi

# 화면과 run.sh 가 같은 실험 폴더(runs/)를 본다. 채팅 기록 등은 .vt/ 에 쌓인다.
set -a; . ./vt.env; set +a
export VIBE_TRADING_HOME="$ROOT/.vt"

URL="http://127.0.0.1:$PORT/reports"
echo "화면 주소: $URL   (끄기: Ctrl+C)"
# 맥이면 브라우저를 자동으로 연다.
if command -v open >/dev/null 2>&1; then (sleep 4; open "$URL") >/dev/null 2>&1 & fi

cd "$SRC/agent"
exec "$ROOT/.venv/bin/python" -c "import sys; from cli import main; sys.argv=['vibe-trading','serve','--port','$PORT']; sys.exit(main())"
