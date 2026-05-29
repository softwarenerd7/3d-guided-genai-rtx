#!/usr/bin/env bash
# Clone and install the Blackboard open-source stack for Daytona sandboxes.
set -euo pipefail

BLACKBOARD_HOME="${BLACKBOARD_HOME:-/home/daytona/blackboard}"
CLONE_ONLY=false
SKIP_INSTALL=false

usage() {
  cat <<'EOF'
Usage: bootstrap.sh [options]

Options:
  --clone-only      Clone repositories without running installs/tests
  --skip-install    Clone but skip bun/npm install steps
  -h, --help        Show this help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --clone-only) CLONE_ONLY=true; shift ;;
    --skip-install) SKIP_INSTALL=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

export PATH="${HOME}/.bun/bin:${PATH}"

mkdir -p "${BLACKBOARD_HOME}"
cd "${BLACKBOARD_HOME}"

clone_repo() {
  local name="$1"
  local url="$2"
  local extra_args="${3:-}"

  if [[ -d "${name}/.git" ]]; then
    echo "==> ${name}: already cloned, fetching latest"
    git -C "${name}" fetch --depth 1 origin main 2>/dev/null || git -C "${name}" fetch --depth 1 origin master 2>/dev/null || true
    git -C "${name}" checkout -q main 2>/dev/null || git -C "${name}" checkout -q master 2>/dev/null || true
    git -C "${name}" pull --ff-only 2>/dev/null || true
    return
  fi

  echo "==> Cloning ${name}"
  # shellcheck disable=SC2086
  git clone --depth 1 ${extra_args} "${url}" "${name}"
}

clone_repo goldfishdb https://github.com/blackboardsh/goldfishdb.git
clone_repo colab https://github.com/blackboardsh/colab.git
clone_repo cottontail https://github.com/blackboardsh/cottontail.git
clone_repo electrobun https://github.com/blackboardsh/electrobun.git "--recurse-submodules"

# Cottontail's QuickJS amalgam needs GNU extensions on Linux (clock_gettime, alloca, etc.).
if [[ "$(uname -s)" == "Linux" ]] && [[ -f "${BLACKBOARD_HOME}/cottontail/build.zig" ]]; then
  if ! grep -q '_GNU_SOURCE' "${BLACKBOARD_HOME}/cottontail/build.zig"; then
    echo "==> Patching cottontail build.zig for Linux (_GNU_SOURCE)"
    sed -i 's/"-std=c11"/"-std=c11", "-D_GNU_SOURCE"/g' "${BLACKBOARD_HOME}/cottontail/build.zig"
  fi
fi

if [[ "${CLONE_ONLY}" == true ]]; then
  echo "==> Clone complete (${BLACKBOARD_HOME})"
  exit 0
fi

if [[ "${SKIP_INSTALL}" == true ]]; then
  echo "==> Skipping install steps"
  exit 0
fi

echo "==> Installing goldfishdb dependencies"
cd "${BLACKBOARD_HOME}/goldfishdb"
if command -v bun >/dev/null 2>&1; then
  bun install
else
  npm install
fi

echo "==> Installing colab dependencies"
cd "${BLACKBOARD_HOME}/colab"
bun install

echo "==> Installing cottontail dependencies"
cd "${BLACKBOARD_HOME}/cottontail"
bun install

echo "==> Installing electrobun package dependencies"
cd "${BLACKBOARD_HOME}/electrobun/package"
bun install

echo "==> Bootstrap complete"
