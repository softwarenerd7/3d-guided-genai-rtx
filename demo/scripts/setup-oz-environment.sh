#!/usr/bin/env bash
# Creates an Oz cloud environment for this repo (requires Oz CLI + auth).
# https://docs.warp.dev/reference/cli/
set -euo pipefail

REPO="${OZ_REPO:-$(git config --get remote.origin.url 2>/dev/null | sed -E 's#.*github.com[:/]([^/]+/[^/.]+).*#\1#' || echo 'YOUR_ORG/3d-guided-genai-rtx')}"
NAME="${OZ_ENV_NAME:-3d-guided-genai-demo}"

echo "Creating Oz environment: $NAME"
echo "Repository: $REPO"

oz environment create \
  --name "$NAME" \
  --docker-image node:22-bookworm \
  --repo "$REPO" \
  --setup-command "cd demo/web && npm ci" \
  --setup-command "pip install -r requirements.txt" \
  --description "NVIDIA 3D Guided GenAI blueprint + Warp/Oz/Vercel web demo"

echo ""
echo "Next: run a cloud agent with:"
echo "  oz agent run-cloud --environment <ENV_ID> --prompt \"cd demo/web && npm run build\""
