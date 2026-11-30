#!/bin/sh

set -e

pnpm i --frozen-lockfile
pnpm update:version

pnpm build

cd dist/element-plus
NPM_CONFIG_WORKSPACE_DIR="$(pwd)/../.." pnpm publish \
  --access public --no-git-checks --publish-wait-timeout 900000
cd -

cd internal/eslint-config
pnpm publish --access public --no-git-checks
cd -

cd internal/metadata
pnpm build
pnpm publish --access public --no-git-checks
cd -

echo "✅ Publish completed"
