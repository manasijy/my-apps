#!/usr/bin/env bash
# Launch the compiled app offline via a tiny local server (needed because
# browsers block ES modules loaded over file://). Falls back to Python if Node
# is unavailable.
set -euo pipefail
cd "$(dirname "$0")"
PORT="${PORT:-4173}"

if [ ! -f "dist/index.html" ]; then
  echo "Building the app for the first time..."
  npm install
  npm run build
fi

echo ""
echo "  Open: http://127.0.0.1:${PORT}/"
echo "  (Press Ctrl+C to stop)"
echo ""

if command -v node >/dev/null 2>&1; then
  exec node serve-dist.mjs "$PORT"
elif command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --directory dist
else
  echo "Node.js or Python 3 is required to serve the built app."
  exit 1
fi
