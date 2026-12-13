#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required to serve the app. Install it from https://nodejs.org/" >&2
  exit 1
fi

if [ ! -f dist/index.html ]; then
  echo "Building the application first..."
  [ -d node_modules ] || npm install
  npm run build
fi

echo "Starting the offline app. Open http://localhost:4173/ in your browser."
exec node serve-dist.mjs
