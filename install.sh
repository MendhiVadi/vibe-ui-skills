#!/usr/bin/env sh
# Usage: ./install.sh <tool|/path/to/skills> [--force]
# Tools: claude, codex, antigravity, gemini, cursor, copilot, windsurf, opencode, cline, amp, goose, kiro, zed, agents
# VIBE_UI_HOME, if set, is used in place of the home folder.
set -eu
target="${1:-}"; force="${2:-}"
base="${VIBE_UI_HOME:-$HOME}"
case "$target" in
  claude|kiro) dest="$base/.$target/skills" ;;
  antigravity) dest="$base/.gemini/config/skills" ;;
  agents|codex|gemini|copilot|cursor|windsurf|opencode|cline|amp|goose|zed) dest="$base/.agents/skills" ;;
  ""|-*) echo "Usage: $0 <claude|codex|antigravity|gemini|cursor|copilot|windsurf|opencode|cline|amp|goose|kiro|zed|agents|path> [--force]" >&2; exit 1 ;;
  *) dest="$target" ;;
esac
src="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)/skills"
mkdir -p "$dest"
for dir in "$src"/*/; do
  name="$(basename "$dir")"
  if [ -e "$dest/$name" ]; then
    if [ "$force" != "--force" ]; then echo "skip     $name (exists)"; continue; fi
    rm -rf "${dest:?}/$name"
  fi
  cp -R "${dir%/}" "$dest/$name"
  echo "install  $name"
done
echo "Done: $dest"
echo "Skills copied. The full app (local site and voice search) needs Node.js 18 or newer: https://nodejs.org"
