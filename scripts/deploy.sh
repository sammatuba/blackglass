#!/usr/bin/env bash
# Manual Pages deploy: build and push dist/ to the gh-pages branch.
# Actions here are manual-only on the free tier (see
# .github/workflows/ci.yml), so this script is the deploy path; GitHub's
# built-in pages-build-deployment workflow publishes the push.
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build

DEPLOY_DIR=$(mktemp -d)
git init -q -b gh-pages "$DEPLOY_DIR"
git -C "$DEPLOY_DIR" remote add origin "$(git remote get-url origin)"
touch "$DEPLOY_DIR/.nojekyll"
cp -r dist/. "$DEPLOY_DIR/"
# Pages has no fallback for typed addresses, so /messages and /groups arrive here.
# Not in public/: on other hosts a 404.html turns their own fallback off.
cp "$DEPLOY_DIR/index.html" "$DEPLOY_DIR/404.html"

git -C "$DEPLOY_DIR" add -A
git -C "$DEPLOY_DIR" -c user.name="${GIT_AUTHOR_NAME:-Sam Matuba}" -c user.email="${GIT_AUTHOR_EMAIL:-sammatuba@users.noreply.github.com}" \
  commit -q -m "deploy: $(git rev-parse --short HEAD) — $(date -u '+%Y-%m-%d %H:%M UTC')"
git -C "$DEPLOY_DIR" push -q --force origin gh-pages
rm -rf "$DEPLOY_DIR"
echo "✓ pushed dist → gh-pages"
