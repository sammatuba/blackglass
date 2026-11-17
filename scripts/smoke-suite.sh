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
# Local runs now manage the full lifecycle: reuse only a server provably
# serving THIS build (asset-hash identity, not just the title — review
# 2026-11-17 #1), reap a stale vite one (word-boundary identity — #3), refuse
# to touch anything else, and kill what they spawn on exit. Timed-out gates
# are killed hard (-k) and orphaned audit browsers (ppid=1, our unique
# --disable-async-dns launch flag) are swept after every gate and at exit.
# INT/TERM run cleanup and EXIT nonzero (review #2); gates run under `wait`
# so the interruption is prompt, not deferred to the gate's own timeout.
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
GATE_PID=""

# Only the local (no SHOT_BASE) run manages the preview server. Live hosts
# target their own origin; hub-smoke takes an ORIGIN, the others the app base.

# Serve-identity check: the page must reference the SAME content-hashed entry
# asset as the local dist/ build. A BLACKGLASS title alone accepted a stale
# checkout's server (the original ps/other/blackglass incident was exactly
# that: a different checkout of the same project, review 2026-11-17 #1).
serves_this_tree() {
  local served expected
  served=$(curl -s --max-time 5 "$BASE_URL/blackglass/" | grep -o 'assets/index-[^"]*\.js' | head -1)
  expected=$(grep -o 'assets/index-[^"]*\.js' dist/index.html 2>/dev/null | head -1)
  [ -n "$served" ] && [ -n "$expected" ] && [ "$served" = "$expected" ]
}

# vite identity from ground truth, not the spoofable args string (reviews
# 2026-11-17 #3, #5, #7, #8: substring, word-boundary, args-shape and
# newline-split matches were all impersonable — `--label node
# /tmp/node_modules/.bin/vite`, a crafted argv[0] containing \n, etc.):
#  1. /proc/PID/exe — the actual executable must be node
#  2. argv[1], parsed NUL-delimited (mapfile, no newline conversion — an
#     embedded \n in an argument must not shift positions) — the SCRIPT being
#     run must be a vite entry (basename vite.js or the .bin/vite shim)
# A real node process whose script is unrelated.js fails (2); a python
# process with vite-shaped arguments fails (1); node -e fails (2).
is_vite_server() {
  local pid="$1" exe script
  local -a argv
  exe=$(readlink "/proc/$pid/exe" 2>/dev/null) || return 1
  [ "${exe##*/}" = "node" ] || return 1
  mapfile -d '' -n 2 -t argv < "/proc/$pid/cmdline" 2>/dev/null || return 1
  script="${argv[1]:-}"
  case "${script##*/}" in
    vite | vite.js) return 0 ;;
    *) return 1 ;;
  esac
}

# Orphaned audit browsers: our launches are the only ones passing
# --disable-async-dns (scripts/lib/nav.mjs); a live one has a node parent,
# an orphan was reparented (ppid=1) or its parent is gone. Killing them is
# what the pipe transport should have done when node died. Identity is ground
# truth, not cmdline: the executable must BE a chromium-family binary (review
# 2026-11-17 #9 — an orphaned `node -e ... -- --disable-async-dns` has the
# flag in its args but is no browser and must survive the sweep).
reap_orphan_browsers() {
  local pid ppid exe pexe
  for pid in $(pgrep -f -- '--disable-async-dns' 2>/dev/null); do
    exe=$(readlink "/proc/$pid/exe" 2>/dev/null) || continue
    case "${exe##*/}" in
      *chrom* | *headless*) ;;
      *) continue ;;
    esac
    # a live audit browser's parent IS the node gate process; a chromium-family
    # exe with the flag whose parent is anything else (init, a subreaper after
    # its node died, a gone parent) is an orphan of OUR launches
    ppid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')
    pexe=$(readlink "/proc/$ppid/exe" 2>/dev/null)
    if [ "$ppid" = "1" ] || [ "${pexe##*/}" != "node" ]; then
      kill "$pid" 2>/dev/null && echo "  reaped orphan browser $pid"
    fi
  done
}

cleanup() {
  # stop the in-flight gate (timeout forwards nothing when killed from
  # outside — take its node child too; chromium dies via pipe EOF, the
  # sweep catches stragglers), then the owned preview if we have one
  if [ -n "$GATE_PID" ]; then
    kill "$GATE_PID" 2>/dev/null
    pkill -P "$GATE_PID" 2>/dev/null
    GATE_PID=""
  fi
  reap_orphan_browsers
  if [ -n "$PREVIEW_PID" ]; then
    kill "$PREVIEW_PID" 2>/dev/null
    # belt and braces: npm may not forward TERM to the vite child
    local listener
    for listener in $(ss -tlnp 2>/dev/null | grep -E ':(4173)\b' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do
      is_vite_server "$listener" && kill "$listener" 2>/dev/null
    done
    echo "── preview server (pid $PREVIEW_PID) stopped"
    PREVIEW_PID=""
  fi
}

# INT/TERM must terminate the suite, not return into it (review 2026-11-17
# #2: a TERM during a gate continued into the next gate and finished 0).
on_signal() {
  trap - EXIT INT TERM
  cleanup
  echo "✗ suite interrupted by $1"
  exit "$2"
}
trap 'on_signal TERM 143' TERM
trap 'on_signal INT 130' INT
trap cleanup EXIT

if [ "$LOCAL_RUN" = 1 ]; then
  if serves_this_tree; then
    echo "── :4173 serves this build — reusing it (not ours to kill)"
  else
    # Reap a stale vite server (the historical leak); refuse anything else.
    for listener in $(ss -tlnp 2>/dev/null | grep -E ':(4173)\b' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do
      if is_vite_server "$listener"; then
        echo "── reaping stale vite server on :4173 (pid $listener: $(ps -p "$listener" -o args= 2>/dev/null | cut -c1-80))"
        kill "$listener" 2>/dev/null
        sleep 1
        kill -9 "$listener" 2>/dev/null
      else
        echo "✗ :4173 is held by pid $listener — not vite, refusing to kill it:"
        echo "    $(ps -p "$listener" -o args= 2>/dev/null)"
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
      echo "✗ spawned preview (pid $PREVIEW_PID) never served this build; log:"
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
  # backgrounded + wait: INT/TERM interrupt the WAIT and run the handler
  # immediately (review 2026-11-17 #2), instead of being deferred until the
  # foreground command returns. -k 10: a gate that ignores TERM gets KILLed
  # 10s later instead of outliving the suite.
  timeout -k 10 "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node "$script" &
  GATE_PID=$!
  if wait "$GATE_PID"; then
    RESULT[$gate]="exit 0"
  else
    rc=$?
    RESULT[$gate]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
  GATE_PID=""
  reap_orphan_browsers
done

if [ "$WITH_CADENCE" = 1 ]; then
  echo "── cadence (real 1×, ${TIMEOUT}s bound)"
  timeout -k 10 "$TIMEOUT" env SMOKE_CHANNEL="$CHANNEL" node scripts/cadence-smoke.mjs &
  GATE_PID=$!
  if wait "$GATE_PID"; then
    RESULT[cadence]="exit 0"
  else
    rc=$?
    RESULT[cadence]=$( [ "$rc" = 124 ] && echo "HUNG (timeout ${TIMEOUT}s)" || echo "exit $rc" )
    failed=$((failed+1))
  fi
  GATE_PID=""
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
