#!/usr/bin/env bash
# Opens the Vibe UI local site on macOS. Double-click this file.
# For checks only: VIBE_UI_DRY=1 prints each command instead of running it.
set -u
cd -- "$(dirname -- "$0")" || exit 1
# Keep the Terminal window open so that messages can be read.
trap 'echo; read -r -p "Press Return to close this window." _' EXIT

node_major=""
if command -v node >/dev/null 2>&1; then
  node_major="$(node -p 'String(parseInt(process.versions.node,10))' 2>/dev/null || true)"
fi

if [ -z "$node_major" ] || [ "$node_major" -lt 18 ]; then
  # setup.command explains what is missing and offers to copy the skills only.
  trap - EXIT; exec bash ./setup.command
  exit $?
fi

if [ "${VIBE_UI_DRY:-}" = "1" ]; then
  echo "would run: node bin/vibe-ui.js start"
  exit 0
fi
echo "Keep this window open while you use the site. Press Ctrl+C to stop it."
node bin/vibe-ui.js start
