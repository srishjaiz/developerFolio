#!/usr/bin/env bash
# Validates a git branch name against conventions.meta.json (Conventional Branch).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec node "${ROOT}/scripts/conventions.js" branch "${1:-${BRANCH_NAME:-}}"
