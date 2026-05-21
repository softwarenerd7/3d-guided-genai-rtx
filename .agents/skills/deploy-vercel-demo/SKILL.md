---
name: deploy-vercel-demo
description: Deploy the 3D Guided GenAI web demo to Vercel from Oz or local Warp
---

# Deploy Vercel demo

## Prerequisites

- Vercel account and project linked to this repo
- `VERCEL_TOKEN` in Oz Agent Secrets or local env (for CLI)
- Node 22+ locally

## Deploy via Vercel CLI

```bash
cd demo/web
npm ci && npm run build
npx vercel link   # first time only
npx vercel --prod
```

## Vercel project settings

| Setting | Value |
|---------|-------|
| Framework | Next.js |
| Root Directory | `demo/web` |
| Build Command | `npm run build` |
| Install Command | `npm ci` |

Alternatively use root `vercel.json` at repo root.

## Environment variables (optional)

| Variable | Purpose |
|----------|---------|
| `HF_TOKEN` | HuggingFace — enables live-nim mode in status API |
| `NGC_API_KEY` | NVIDIA NIM |
| `OZ_API_KEY` | Oz API integration flag in `/api/status` |

## Verify deployment

```bash
curl -s https://YOUR_DEPLOYMENT.vercel.app/api/status
```

## Oz automation

Schedule or trigger from Oz:

```bash
oz agent run-cloud --environment <ENV_ID> \
  --prompt "Deploy demo/web to Vercel using VERCEL_TOKEN secret and verify /api/status"
```
