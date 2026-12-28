#!/usr/bin/env sh
# Usage: ./install.sh <claude|agents|gemini|copilot|/path/to/skills> [--force]
set -eu
target="${1:-}"; force="${2:-}"
case "$target" in
  claude|agents|gemini|copilot) dest="$HOME/.$target/skills" ;;
  ""|-*) echo "Usage: $0 <claude|agents|gemini|copilot|path> [--force]" >&2; exit 1 ;;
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
