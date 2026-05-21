# Oz cloud agent environment (glibc required — no Alpine/musl)
# https://docs.warp.dev/agent-platform/cloud-agents/environments/
FROM node:22-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    python3 \
    python3-pip \
    python3-venv \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace

# Oz clones repos into the workspace; setup commands run after clone:
#   cd demo/web && npm ci
#   pip install -r requirements.txt

ENV NODE_ENV=development
ENV DEMO_WEB_PORT=3000

EXPOSE 3000
