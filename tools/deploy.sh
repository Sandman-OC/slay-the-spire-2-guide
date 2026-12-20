#!/bin/sh
# Publish the guide to both hosts: GitHub Pages (serves the main branch of the
# public repository) and Cloudflare Pages (uploaded with wrangler).
# Usage: sh tools/deploy.sh   (run from the repository root after merging to main)
# The public repository gets one snapshot commit of main's files under the
# GitHub no-reply identity, so local commit identities are never published.
set -e
REMOTE=https://github.com/Sandman-OC/slay-the-spire-2-guide.git
ID=317534032+Sandman-OC@users.noreply.github.com
git fetch -q "$REMOTE" main
TREE=$(git rev-parse 'main^{tree}')
if [ "$TREE" != "$(git rev-parse 'FETCH_HEAD^{tree}')" ]; then
  C=$(GIT_AUTHOR_NAME=Sandman-OC GIT_AUTHOR_EMAIL=$ID GIT_COMMITTER_NAME=Sandman-OC GIT_COMMITTER_EMAIL=$ID \
    git commit-tree "$TREE" -p FETCH_HEAD -m "$(git log -1 --format=%s main)")
  git push "$REMOTE" "$C:refs/heads/main"
fi
SITE=$(mktemp -d)
cp -r ./*.html assets "$SITE"
npx wrangler pages deploy "$SITE" --project-name slay-the-spire-2-guide --branch main --commit-dirty=true
rm -rf "$SITE"
