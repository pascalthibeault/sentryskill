#!/usr/bin/env bash
set -euo pipefail

# Install SentrySkill into an OpenClaw workspace.
# Usage:
#   ./scripts/install-openclaw.sh [workspace_path]
#   ./scripts/install-openclaw.sh ~/openclaw-workspace

WORKSPACE="${1:-$HOME/openclaw-workspace}"
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL_SRC="$REPO_ROOT/openclaw/SKILL.md"
SKILL_DST_DIR="$WORKSPACE/skills/sentryskill"
SKILL_DST="$SKILL_DST_DIR/SKILL.md"

if [[ ! -f "$SKILL_SRC" ]]; then
  echo "❌ Cannot find $SKILL_SRC"
  exit 1
fi

mkdir -p "$SKILL_DST_DIR"
cp "$SKILL_SRC" "$SKILL_DST"

echo "✅ Installed OpenClaw skill wrapper to: $SKILL_DST"

if command -v sentry >/dev/null 2>&1; then
  echo "✅ 'sentry' CLI found: $(command -v sentry)"
else
  cat <<'EOF'
⚠️  'sentry' CLI not found in PATH.
Install it with one of:

  npm install -g sentryskill

or from source in this repo:

  npm install
  npm run build
  npm link
EOF
fi

echo
cat <<EOF
Quick test:
  sentry scan "$WORKSPACE/skills/sentryskill" --full-report
EOF
