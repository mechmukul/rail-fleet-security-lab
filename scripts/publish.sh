#!/usr/bin/env bash
# Build the course from the last commit and put it on the gh-pages branch.
# Usage: scripts/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
commit=$(git rev-parse --short HEAD)
tmp=$(mktemp -d)
trap 'git worktree remove --force "$tmp/site" 2>/dev/null || true' EXIT

# A clean copy, so nothing that is git-ignored can reach the public site.
mkdir "$tmp/src"
git archive HEAD visualiser | tar -x -C "$tmp/src"
(cd "$tmp/src/visualiser" && npm ci --silent && npm test --silent && npm run -s build)

if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git fetch -q origin gh-pages
  git worktree add -q --detach "$tmp/site" origin/gh-pages
else
  git worktree add -q --detach "$tmp/site"
  git -C "$tmp/site" checkout -q --orphan site-first
fi
cd "$tmp/site"
git rm -rfq . >/dev/null 2>&1 || true
cp -R "$tmp/src/visualiser/dist/." .
touch .nojekyll
git add -A
git diff --cached --quiet && { echo "Nothing new to publish."; exit 0; }
git commit -qm "Publish $commit"
git push -q origin HEAD:refs/heads/gh-pages
cd "$root"
echo "Published $commit"
