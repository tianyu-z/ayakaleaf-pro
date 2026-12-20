#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
if [ ! -f .env ]; then
  echo "Missing .env in deploy/. Copy .env.example to .env and configure your secrets first." >&2
  exit 1
fi
docker compose up -d --build
