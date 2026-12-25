#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"
export PATH="/Users/pailchen/.nvm/versions/node/v22.22.2/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

lsof -ti:5199,3099 | xargs kill -9 2>/dev/null || true
sleep 1

cd "$DIR"
nohup node start.js > /tmp/south-china-travel.log 2>&1 &
echo "✅ 华南13天自驾路书前后端已在后台启动 (:5199 / :3099)"
