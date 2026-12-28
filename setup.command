#!/usr/bin/env bash
# Vibe UI setup for macOS. Double-click this file.
# For checks only: VIBE_UI_DRY=1 prints each command instead of running it.
set -u
cd -- "$(dirname -- "$0")" || exit 1
# Keep the Terminal window open so that messages can be read.
trap 'echo; read -r -p "Press Return to close this window." _' EXIT

node_major=""
if command -v node >/dev/null 2>&1; then
  node_major="$(node -p 'String(parseInt(process.versions.node,10))' 2>/dev/null || true)"
fi

if [ -n "$node_major" ] && [ "$node_major" -ge 18 ]; then
  if [ "${VIBE_UI_DRY:-}" = "1" ]; then
    echo "would run: node bin/vibe-ui.js setup"
    exit 0
  fi
  node bin/vibe-ui.js setup
  exit $?
fi

if [ -n "$node_major" ]; then
  echo "Node.js 18 or newer is needed for the full app, and this computer has version $node_major."
else
  echo "Node.js 18 or newer is needed for the full app, and it was not found."
fi
echo "Get it from https://nodejs.org and then run this file again."
echo
echo "You can copy just the skills now, without Node.js."
echo "Tools: claude, codex, antigravity, gemini, cursor, copilot, windsurf,"
echo "       opencode, cline, amp, goose, kiro, zed, agents"

while :; do
  printf 'Type a tool name, or n to skip [claude]: '
  if ! read -r tool; then echo; exit 1; fi
  case "${tool:=claude}" in
    n|N) exit 1 ;;
    claude|codex|antigravity|gemini|cursor|copilot|windsurf|opencode|cline|amp|goose|kiro|zed|agents) break ;;
    *) echo "That name is not in the list." ;;
  esac
done

if [ "${VIBE_UI_DRY:-}" = "1" ]; then
  echo "would run: sh install.sh $tool"
  exit 0
fi
sh ./install.sh "$tool"
