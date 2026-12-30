#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -d node_modules/@playwright ]; then
  npm install --no-audit --no-fund
fi

node serve.cjs &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null || true' EXIT
sleep 1

for t in smoke finds victory waves classes controller christmas ad-timers pixel-art rules scoreboard; do
  if [ -f "$t.mjs" ]; then node "$t.mjs"; fi
done

echo "all tests passed"
