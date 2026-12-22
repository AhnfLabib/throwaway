#!/usr/bin/env bash
# Installs the video/illustration skills into .claude/skills, pinned to reviewed commits.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"; dest="$root/.claude/skills"; tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$dest"
grab() { # repo commit skill...
  local repo=$1 sha=$2; shift 2; local d="$tmp/${repo//\//_}"
  git init -q "$d"
  GIT_LFS_SKIP_SMUDGE=1 git -C "$d" fetch -q --depth 1 "https://github.com/$repo" "$sha"
  GIT_LFS_SKIP_SMUDGE=1 git -C "$d" checkout -q FETCH_HEAD
  for s in "$@"; do rm -rf "${dest:?}/$s"; cp -R "$d/skills/$s" "$dest/$s"; echo "installed $s ($repo)"; done
}
grab heygen-com/hyperframes 368cc09054650d2027cf3bfdf539c83ce23a1fa2 hyperframes hyperframes-cli hyperframes-registry media-use
grab remotion-dev/skills 2d814248b8204fd4ee081ec67a8d334f020a3b88 remotion-best-practices
grab greensock/gsap-skills aed9cfd3277740755f6bfc1155c7aa645403b760 gsap-core gsap-timeline gsap-plugins
grab anthropics/skills c82f95bc9d46711013adb11f692bcd915f559ce0 canvas-design algorithmic-art
