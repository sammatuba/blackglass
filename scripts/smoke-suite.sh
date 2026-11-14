#!/usr/bin/env bash
# The browser smoke suite as one command — the 8 gate smokes (os, resume,
# shade, anthology, hub, exam, radar, finale) + the nav-perf perf gate.
#
#   Local (default):  SMOKE_CHANNEL=chromium bash scripts/smoke-suite.sh
#   Live host:        SHOT_BASE=https://... bash scripts/smoke-suite.sh
#   Real-1× cadence:  bash scripts/smoke-suite.sh --with-cadence
#   Subset / order:   bash scripts/smoke-suite.sh hub os ...
#
# Why a runner (2026-11-14): the recovered-host re-run in HANDOFF §7b #4 kept
# being a hand-typed loop; this pins the gate list, gives every smoke a hard
# timeout (a wedged compositor hangs a smoke forever instead of failing it),
# and checks the server on :4173 actually serves THIS tree before starting.
# Per-smoke flags live in each script's header (SHOT_BASE semantics differ).
set -uo pipefail
cd "$(dirname "$0")/.."

GATES_DEFAULT="os resume shade anthology hub exam radar finale nav-perf"
CHANNEL="${SMOKE_CHANNEL:-chromium}"
TIMEOUT="${SMOKE_TIMEOUT:-300}"
WITH_CADENCE=0
if [ "${1:-}" = "--with-cadence" ]; then
  WITH_CADENCE=1
  shift
fi
GATES=("${@:-}")
[ ${#GATES[@]} -eq 0 ] && GATES=($GATES_DEFAULT)

# Only the local (no SHOT_BASE) run manages the preview server. Live hosts
# target their own origin; hub-smoke takes an ORIGIN, the others the app base.
if [ -z "${SHOT_BASE:-}" ]; then
  served_title=$(curl -s --max-time 5 http://localhost:4173/blackglass/ | grep -o '<title>[^<]*</title>' || true)
  if ! echo "$served_title" | grep -q BLACKGLASS; then
    echo "✗ :4173 is not serving this build (title: ${served_title:-none})."
    echo "  Stale server on the port? Kill it, then: npm run preview"
    exit 1
  fi
fi

declare -A RESULT
failed=0
for gate in "${GATES[@]}"; do
  script="scripts/${gate}-smoke.mjs"
  [ "$gate" = "nav-perf" ] && script="scripts/nav-perf.mjs"
  if [ ! -f "$script" ]; then
    echo "✗ no script for gate '$gate' ($script missing)"
    RESULT[$gate]="no-script"
    failed=$((failed+1))
    continue
  fi
  echo "── ${gate} (${TIMEOUT}s bound)"
  if timeout "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node "$script"; then
    RESULT[$gate]="exit 0"
  else
    rc=$?
    RESULT[$gate]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
done

if [ "$WITH_CADENCE" = 1 ]; then
  echo "── cadence (real 1×, ${TIMEOUT}s bound)"
  if timeout "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node scripts/cadence-smoke.mjs; then
    RESULT[cadence]="exit 0"
  else
    rc=$?
    RESULT[cadence]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
fi

echo
echo "══ smoke suite (${CHANNEL})"
for gate in "${!RESULT[@]}"; do
  printf '  %-10s %s\n' "$gate" "${RESULT[$gate]}"
done
if [ "$failed" -gt 0 ]; then
  echo "✗ ${failed} gate(s) failed"
  exit 1
fi
echo "✓ all gates exit 0"
