#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm test
npm run build
cp backend/lambda.mjs backend/bedrock.mjs dist/server/
cp backend/worker.mjs dist/server/worker.mjs
(cd dist/server && zip -q -j ../aui-common-lambda.zip api.mjs atlas.mjs catalog.mjs assets.mjs worker.mjs lambda.mjs bedrock.mjs)
