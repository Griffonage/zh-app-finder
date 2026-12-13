#!/bin/sh
# Publish the GitHub main tree with Gitee's homepage, keeping both histories.
set -eu
cd "$(git rev-parse --show-toplevel)"
git fetch --no-tags gitee refs/heads/main
previous=$(git rev-parse FETCH_HEAD)
source=$(git rev-parse refs/heads/main)
base=$(git merge-base "$source" "$previous")
if [ "$base" != "$previous" ]; then
  # Refuse to overwrite independent changes, including edits to the homepage.
  git diff --exit-code "$base" "$previous" -- . ':(exclude)README.md'
  test "$(git rev-parse "$previous:README.md")" = "$(git rev-parse "$base:README.gitee.md")" || {
    echo 'Gitee README.md changed independently. Review before publishing.' >&2
    exit 1
  }
fi

tmp=$(mktemp -d)
trap 'rm -f "$tmp/index" "$tmp/index.lock"; rmdir "$tmp"' EXIT
export GIT_INDEX_FILE="$tmp/index"
git read-tree "$source"
git update-index --cacheinfo 100644 "$(git rev-parse "$source:README.gitee.md")" README.md
tree=$(git write-tree)
if [ "$tree" = "$(git rev-parse "$previous^{tree}")" ]; then
  echo 'Gitee is up to date.'
  exit 0
fi
set -- -p "$source"
if [ "$base" != "$previous" ]; then
  set -- -p "$previous" "$@"
fi
commit=$(git commit-tree "$tree" "$@" -m 'Publish Gitee homepage and sync main')
git push gitee "$commit:refs/heads/main"
