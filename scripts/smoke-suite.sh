#!/usr/bin/env bash
# Every browser check as one command: Dead Air (calls), the ten phones read straight
# through (phones), then every exercise, both explorables and the phones again,
# wandering this time (family). In between, somebody who can't keep still (fidget).
#
#   npm run build && bash scripts/smoke-suite.sh
#   bash scripts/smoke-suite.sh calls                      only one of them
#   STORY_URL=https://…/blackglass/ bash scripts/smoke-suite.sh      a site that's already up
#
# JOBS, KEYS, LEAVE, SEEDS and SHOTS are passed on; see the top of each check.
# Serves dist/ itself on a port of its own and stops only that.
set -uo pipefail
cd "$(dirname "$0")/.."
checks=("$@"); [ ${#checks[@]} -eq 0 ] && checks=(calls phones fidget family)
server=""
stop() { [ -n "$server" ] && kill "$server" 2>/dev/null; server=""; }
trap stop EXIT; trap 'exit 130' INT; trap 'exit 143' TERM

if [ -z "${STORY_URL:-}" ]; then
  [ -f dist/index.html ] || { echo "✗ nothing in dist/, run npm run build first"; exit 1; }
  port="${PORT:-4199}"; log=$(mktemp)
  node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port "$port" --strictPort >"$log" 2>&1 & server=$!
  export STORY_URL="http://127.0.0.1:$port/blackglass/"
  for _ in $(seq 60); do
    kill -0 "$server" 2>/dev/null || { echo "✗ couldn’t serve dist/ on port $port:"; tail -3 "$log"; server=""; exit 1; }
    curl -sf -o /dev/null --max-time 5 "$STORY_URL" && break; sleep .5
  done
fi

failed=0
for check in "${checks[@]}"; do
  [ -f "scripts/$check-smoke.mjs" ] || { echo "✗ no check called $check"; failed=1; continue; }
  echo "── $check"
  timeout -k 10 "${SMOKE_TIMEOUT:-3600}" node "scripts/$check-smoke.mjs" & wait $! || { failed=1; echo "✗ $check"; }
done
exit $failed
