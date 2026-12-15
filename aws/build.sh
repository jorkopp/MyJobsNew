#!/bin/bash
# Packages the website and API into the build folder.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf build
mkdir -p build/api/client/client build/db

(cd client/client && npm ci && npm run build)
cp -r client/client/dist build/api/client/client/dist

# copied by name so .env and key files never end up in the zip
mkdir build/api/server
for f in app.js lambda.js package.json package-lock.json config controllers data middleware routes services utils; do
  cp -r "server/$f" build/api/server/
done
(cd build/api/server && npm ci --omit=dev)

cp aws/db/index.js aws/db/queries.js aws/db/accounts.js aws/db/package.json aws/db/package-lock.json build/db/
(cd build/db && npm ci --omit=dev)
