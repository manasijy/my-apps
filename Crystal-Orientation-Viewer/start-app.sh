#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required to run this app."
  echo "Install Node.js from https://nodejs.org/ and try again."
  exit 1
fi
node serve-dist.mjs
