#!/usr/bin/env bash
# Run smoke tests for GoldfishDB, Cottontail, Colab deps, and Electrobun unit tests.
set -euo pipefail

BLACKBOARD_HOME="${BLACKBOARD_HOME:-/home/daytona/blackboard}"
QUICK=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --quick) QUICK=true; shift ;;
    -h|--help)
      echo "Usage: verify-stack.sh [--quick]"
      exit 0
      ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

export PATH="${HOME}/.bun/bin:${PATH}"

if [[ ! -d "${BLACKBOARD_HOME}/goldfishdb" ]]; then
  echo "Stack not bootstrapped. Run blackboard-bootstrap.sh first." >&2
  exit 1
fi

failures=0
run_step() {
  local label="$1"
  shift
  echo ""
  echo "========================================"
  echo "  ${label}"
  echo "========================================"
  if "$@"; then
    echo "OK: ${label}"
  else
    echo "FAIL: ${label}" >&2
    failures=$((failures + 1))
  fi
}

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXAMPLES_DIR="$(cd "${SCRIPT_DIR}/../examples" && pwd)"

run_step "GoldfishDB tests" bash -c "
  cd '${BLACKBOARD_HOME}/goldfishdb' &&
  npm test
"

run_step "GoldfishDB demo" bash -c "
  cd '${EXAMPLES_DIR}' &&
  bun run goldfishdb-demo.ts
"

run_step "Cottontail tests" bash -c "
  cd '${BLACKBOARD_HOME}/cottontail' &&
  bun run test:zig &&
  bun run test:js
"

if [[ "${QUICK}" != true ]]; then
  run_step "Electrobun unit tests" bash -c "
    cd '${BLACKBOARD_HOME}/electrobun/package' &&
    bun run test:unit
  "

  run_step "Colab dependency check" bash -c "
    cd '${BLACKBOARD_HOME}/colab' &&
    bun run setup
  "
fi

echo ""
if [[ "${failures}" -gt 0 ]]; then
  echo "${failures} verification step(s) failed." >&2
  exit 1
fi

echo "All verification steps passed."
