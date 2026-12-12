#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo
  echo "Node.js is required to run this app."
  echo "Install the LTS version from https://nodejs.org/ and run this script again."
  echo
  exit 1
fi

node serve-dist.mjs
