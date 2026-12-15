#!/usr/bin/env bash
# Start/stop a local DSH 0.3.0-rc.2 web profile with this working tree's plugin
# loaded (upstream brand-official disabled), for visual feedback at
# http://127.0.0.1:3099 . Usage: scripts/dev-local.sh start|stop|status
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
HOME_DIR="${DSH_STEEN_LOCAL_HOME:-$REPO/local-test-home}"
DSH="$REPO/node_modules/.bin/dsh"
PIDFILE="$HOME_DIR/dsh.pid"
PORT="${DSH_STEEN_LOCAL_PORT:-3099}"
PROFILE_DIR="$HOME_DIR/home/profiles/web"

prepare() {
  mkdir -p "$PROFILE_DIR/node_modules/@jaco-tech"
  ln -sfn "$REPO" "$PROFILE_DIR/node_modules/@jaco-tech/dsh-steen-ui"
  cat > "$PROFILE_DIR/cordis.patch.yml" <<'YAML'
# Local test profile for @jaco-tech/dsh-steen-ui.
- insert:
    - id: steen-ui
      name: '@jaco-tech/dsh-steen-ui'
- id: ui-brand-official
  disabled: true
- id: web
  config:
    port: 3099
YAML
}

case "${1:-start}" in
  start)
    prepare
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "already running: pid $(cat "$PIDFILE") http://127.0.0.1:$PORT"; exit 0
    fi
    if command -v ss >/dev/null 2>&1 && ss -ltn 2>/dev/null | grep -q ":$PORT "; then
      echo "port $PORT is in use by another process; refusing to start" >&2; exit 1
    fi
    log="$HOME_DIR/dsh.log"
    ( cd "$REPO" && DSH_HOME="$HOME_DIR/home" setsid "$DSH" web --no-open --host 127.0.0.1 --port "$PORT" >"$log" 2>&1 & echo $! > "$PIDFILE" )
    # setsid forks into a new session; record the actual listener pid once it binds.
    for _ in $(seq 1 20); do
      listener="$(ss -ltnp 2>/dev/null | grep ":$PORT " | grep -o 'pid=[0-9]*' | cut -d= -f2 | head -1 || true)"
      [ -n "${listener:-}" ] && { echo "$listener" > "$PIDFILE"; break; }
      sleep 0.5
    done
    echo "started: pid $(cat "$PIDFILE") http://127.0.0.1:$PORT (log $log)"
    ;;
  stop)
    if [ -f "$PIDFILE" ]; then
      pid="$(cat "$PIDFILE")"
      if kill -0 "$pid" 2>/dev/null; then kill -- -"$pid" 2>/dev/null || kill "$pid" 2>/dev/null || true; sleep 1; kill -9 -- -"$pid" 2>/dev/null || true; fi
      rm -f "$PIDFILE"
      echo "stopped $pid"
    else
      echo "not running"
    fi
    ;;
  status)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "running: pid $(cat "$PIDFILE") http://127.0.0.1:$PORT"
    else
      echo "not running"
    fi
    ;;
  *) echo "usage: $0 start|stop|status" >&2; exit 2 ;;
esac
