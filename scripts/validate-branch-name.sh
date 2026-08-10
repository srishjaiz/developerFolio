#!/usr/bin/env bash
# Validates the current (or provided) git branch name against Conventional Branch.
# Spec: https://conventionalbranch.org/
set -euo pipefail

BRANCH_NAME="${1:-${BRANCH_NAME:-}}"

if [[ -z "${BRANCH_NAME}" ]]; then
  if git rev-parse --abbrev-ref HEAD >/dev/null 2>&1; then
    BRANCH_NAME="$(git rev-parse --abbrev-ref HEAD)"
  else
    echo "Unable to determine branch name."
    exit 1
  fi
fi

# Detached HEAD / GitHub merge refs are not user branches.
if [[ "${BRANCH_NAME}" == "HEAD" ]]; then
  echo "Skipping branch name check for detached HEAD."
  exit 0
fi

TRUNK_PATTERN='^(main|master|develop|gh-pages)$'
BOT_PATTERN='^(dependabot|renovate|pre-commit-ci|github-actions)/.+$'
TYPE_PATTERN='(feature|feat|bugfix|fix|hotfix|release|chore|docs|refactor|test|ci|ai|copilot|cursor|claude|codex)'
# Conventional Branch description: lowercase alphanumerics, hyphens, and dots.
# No consecutive, leading, or trailing separators.
SEGMENT='[a-z0-9]+(\.[a-z0-9]+)*'
DESCRIPTION="${SEGMENT}(-${SEGMENT})*"
PREFIXED_PATTERN="^${TYPE_PATTERN}/${DESCRIPTION}$"

if [[ "${BRANCH_NAME}" =~ ${TRUNK_PATTERN} ]] ||
  [[ "${BRANCH_NAME}" =~ ${BOT_PATTERN} ]] ||
  [[ "${BRANCH_NAME}" =~ ${PREFIXED_PATTERN} ]]; then
  echo "Branch name '${BRANCH_NAME}' is valid."
  exit 0
fi

cat <<EOF
Invalid branch name: '${BRANCH_NAME}'

Use Conventional Branch: <type>/<short-kebab-description>

Allowed types:
  feature|feat, bugfix|fix, hotfix, release, chore, docs, refactor, test, ci

Examples:
  feature/add-dark-mode
  fix/resume-download-path
  chore/update-dependencies
  ci/add-pipeline-and-conventions
  release/v1.2.0

Rules:
  - lowercase letters, numbers, hyphens, and dots only
  - no underscores, spaces, or consecutive separators
  - description cannot start or end with '-' or '.'

See CONTRIBUTING.md for the full convention.
EOF
exit 1
