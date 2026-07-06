#!/bin/bash
# install.sh — copy the demo-video skill's entry file(s) + shared core into a target project.
# Usage: ./install.sh <agent> [target_dir]
#   agent:  claude | cursor | windsurf | copilot | agents | all
#   target: destination project root (default: current directory)
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
AGENT="${1:-}"
DEST="${2:-$(pwd)}"

if [ -z "$AGENT" ]; then
  echo "Usage: ./install.sh <claude|cursor|windsurf|copilot|agents|all> [target_dir]"
  exit 1
fi

copy_core() { # copies scripts/ + references/ so every entry file resolves its paths
  mkdir -p "$1/scripts" "$1/references"
  cp "$SRC/scripts/cap_scene.template.js" "$1/scripts/"
  cp "$SRC/scripts/postprocess.sh"        "$1/scripts/"
  cp "$SRC/references/playbook.md"        "$1/references/"
}

install_claude() {
  local d="$DEST/.claude/skills/demo-video"
  mkdir -p "$d"; cp "$SRC/SKILL.md" "$d/"; copy_core "$d"
  echo "✓ Claude Code  -> $d/SKILL.md"
}
install_cursor() {
  mkdir -p "$DEST/.cursor/rules"; cp "$SRC/.cursor/rules/demo-video.mdc" "$DEST/.cursor/rules/"
  copy_core "$DEST"; echo "✓ Cursor       -> $DEST/.cursor/rules/demo-video.mdc"
}
install_windsurf() {
  cp "$SRC/.windsurfrules" "$DEST/"; copy_core "$DEST"
  echo "✓ Windsurf     -> $DEST/.windsurfrules"
}
install_copilot() {
  mkdir -p "$DEST/.github"; cp "$SRC/.github/copilot-instructions.md" "$DEST/.github/"
  copy_core "$DEST"; echo "✓ Copilot      -> $DEST/.github/copilot-instructions.md"
}
install_agents() {
  cp "$SRC/AGENTS.md" "$DEST/"; copy_core "$DEST"
  echo "✓ AGENTS.md    -> $DEST/AGENTS.md"
}

case "$AGENT" in
  claude)   install_claude ;;
  cursor)   install_cursor ;;
  windsurf) install_windsurf ;;
  copilot)  install_copilot ;;
  agents)   install_agents ;;
  all)      install_claude; install_cursor; install_windsurf; install_copilot; install_agents ;;
  *) echo "Unknown agent: $AGENT"; exit 1 ;;
esac

echo "Done. Shared core (scripts/, references/playbook.md) copied alongside the entry file(s)."
