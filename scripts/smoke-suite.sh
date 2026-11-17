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
#
# Why the suite owns the server (2026-11-16): sessions kept leaving preview
# servers behind (the ps/other/blackglass stale-server incident) and a hand-run
# `npm run preview` in "terminal 1" outliving its session is exactly that leak.
# Local runs now manage the full lifecycle: reuse a healthy server, reap a
# stale vite one, refuse to touch anything else, and kill what they spawn on
# exit — so "prevent stale servers" is enforced, not remembered. Timed-out
# gates are killed hard (-k) and orphaned audit browsers (ppid=1, our unique
# --disable-async-dns launch flag) are swept after every gate and at exit.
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
GATES=("$@")
[ ${#GATES[@]} -eq 0 ] && GATES=($GATES_DEFAULT)

BASE_URL="${SHOT_BASE:-http://localhost:4173}"
LOCAL_RUN=0
[ -z "${SHOT_BASE:-}" ] && LOCAL_RUN=1
PREVIEW_PID=""

# Only the local (no SHOT_BASE) run manages the preview server. Live hosts
# target their own origin; hub-smoke takes an ORIGIN, the others the app base.
serves_this_tree() {
  local served_title
  served_title=$(curl -s --max-time 5 "$BASE_URL/blackglass/" | grep -o '<title>[^<]*</title>' || true)
  echo "$served_title" | grep -q BLACKGLASS
}

# Orphaned audit browsers: our launches are the only ones passing
# --disable-async-dns (scripts/lib/nav.mjs); a live one has a node parent,
# an orphan was reparented (ppid=1) or its parent is gone. Killing them
# is what the pipe transport should have done when node died.
reap_orphan_browsers() {
  local pid ppid
  for pid in $(pgrep -f -- '--disable-async-dns' 2>/dev/null); do
    ppid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')
    if [ -z "$ppid" ] || [ "$ppid" = "1" ] || ! ps -p "$ppid" >/dev/null 2>&1; then
      kill "$pid" 2>/dev/null && echo "  reaped orphan browser $pid"
    fi
  done
}

cleanup() {
  trap - EXIT INT TERM
  reap_orphan_browsers
  if [ -n "$PREVIEW_PID" ]; then
    kill "$PREVIEW_PID" 2>/dev/null
    # belt and braces: npm may not forward TERM to the vite child
    local listener
    for listener in $(ss -tlnp 2>/dev/null | grep -E ':(4173)\b' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do
      ps -p "$listener" -o args= 2>/dev/null | grep -q vite && kill "$listener" 2>/dev/null
    done
    echo "── preview server (pid $PREVIEW_PID) stopped"
  fi
}
trap cleanup EXIT INT TERM

if [ "$LOCAL_RUN" = 1 ]; then
  if serves_this_tree; then
    echo "── :4173 already serves this tree — reusing it (not ours to kill)"
  else
    # Reap a stale vite server (the historical leak); refuse anything else.
    for listener in $(ss -tlnp 2>/dev/null | grep -E ':(4173)\b' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do
      args=$(ps -p "$listener" -o args= 2>/dev/null || true)
      if echo "$args" | grep -q vite; then
        echo "── reaping stale vite server on :4173 (pid $listener: ${args:0:80})"
        kill "$listener" 2>/dev/null
        sleep 1
        kill -9 "$listener" 2>/dev/null
      elif [ -n "$args" ]; then
        echo "✗ :4173 is held by pid $listener — not vite, refusing to kill it:"
        echo "    $args"
        echo "  Stop it yourself or set SHOT_BASE."
        exit 1
      fi
    done
    if [ ! -f dist/index.html ]; then
      echo "✗ dist/ missing — run npm run build first (vite preview serves dist/)."
      exit 1
    fi
    npm run preview >/tmp/blackglass-preview.log 2>&1 &
    PREVIEW_PID=$!
    ok=0
    for _ in $(seq 1 60); do
      if serves_this_tree; then ok=1; break; fi
      kill -0 "$PREVIEW_PID" 2>/dev/null || break
      sleep 0.5
    done
    if [ "$ok" != 1 ]; then
      echo "✗ spawned preview (pid $PREVIEW_PID) never served this tree; log:"
      tail -5 /tmp/blackglass-preview.log
      exit 1
    fi
    echo "── spawned preview server (pid $PREVIEW_PID) — killed on exit"
  fi
fi

declare -A RESULT
failed=0
for gate in "${GATES[@]}"; do
  # RESULT is keyed by the gate name; an empty/garbled name must never reach
  # that subscript (bash: bad array subscript aborts the assignment and the
  # accounting then lies — seen live 2026-11-16 with the empty-gate bug).
  if ! [[ "$gate" =~ ^[a-z0-9-]+$ ]]; then
    echo "✗ invalid gate name '$gate'"
    RESULT["invalid:$failed"]="failed"
    failed=$((failed+1))
    continue
  fi
  script="scripts/${gate}-smoke.mjs"
  [ "$gate" = "nav-perf" ] && script="scripts/nav-perf.mjs"
  if [ ! -f "$script" ]; then
    echo "✗ no script for gate '$gate' ($script missing)"
    RESULT[$gate]="no-script"
    failed=$((failed+1))
    continue
  fi
  echo "── ${gate} (${TIMEOUT}s bound)"
  # -k 10: a gate that ignores TERM gets KILLed 10s later instead of
  # outliving the suite (playwright's pipe transport takes its browser down
  # when node dies; the KILL guard covers node itself wedging).
  if timeout -k 10 "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node "$script"; then
    RESULT[$gate]="exit 0"
  else
    rc=$?
    RESULT[$gate]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
  reap_orphan_browsers
done

if [ "$WITH_CADENCE" = 1 ]; then
  echo "── cadence (real 1×, ${TIMEOUT}s bound)"
  if timeout -k 10 "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node scripts/cadence-smoke.mjs; then
    RESULT[cadence]="exit 0"
  else
    rc=$?
    RESULT[cadence]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
  reap_orphan_browsers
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
