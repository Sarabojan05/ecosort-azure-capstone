#!/usr/bin/env bash
set -euo pipefail

VERSION="2.0.0"
COMMIT_SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}"
SHORT_SHA="${COMMIT_SHA:0:7}"

mkdir -p dist
rm -f dist/ecosort-release.zip dist/ecosort-release.zip.sha256

cat > site/version.json <<JSON
{
  "version": "${VERSION}",
  "commit": "${COMMIT_SHA}"
}
JSON

python3 -m zipfile -c dist/ecosort-release.zip site
(
  cd dist
  sha256sum ecosort-release.zip > ecosort-release.zip.sha256
)

echo "Release package created:"
ls -lh dist/
echo "Commit: ${SHORT_SHA}"
cat dist/ecosort-release.zip.sha256
