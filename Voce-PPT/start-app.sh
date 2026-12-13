#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"

if [ ! -f "dist/index.html" ]; then
  echo "[!] dist/index.html was not found."
  echo "    Build the app first:  npm install && npm run build"
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js was not found on PATH."
  echo "    Install Node.js, or host the dist folder on any static web server."
  exit 1
fi

PORT="${PORT:-4173}"
export PORT
echo "Starting the local server on http://localhost:${PORT} ..."
node serve-dist.mjs &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' INT TERM

sleep 1
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:${PORT}" >/dev/null 2>&1 || true
elif command -v open >/dev/null 2>&1; then
  open "http://localhost:${PORT}" >/dev/null 2>&1 || true
fi

echo "Press Ctrl+C to stop the server."
wait "$SERVER_PID"
