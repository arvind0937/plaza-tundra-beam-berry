#!/bin/sh
set -eu
cd /workspace
if curl -sf -o /dev/null --max-time 1 http://127.0.0.1:8080/; then
  exit 0
fi
node scripts/pack-extension.mjs
npm run dev > /tmp/dev-server.log 2>&1 &
exit 0
