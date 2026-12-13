#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18 or newer is required. Install it from https://nodejs.org/"
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ ! -f dist/index.html ]; then
  echo "Building production bundle..."
  npm run build
fi

echo "Starting GSFE MD Explorer..."
node serve-dist.mjs
