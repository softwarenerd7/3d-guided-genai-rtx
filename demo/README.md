# Warp · Oz · Vercel Demo

Interactive demonstration of the **NVIDIA 3D Guided Generative AI Blueprint** on the Warp agentic development stack.

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│   Blender   │ ──► │   ComfyUI    │ ──► │ FLUX NIM    │ ──► │  Vercel UI   │
│  depth map  │     │  BlenderAI   │     │ (RTX/local) │     │  (this demo) │
└─────────────┘     └──────────────┘     └─────────────┘     └──────────────┘
       ▲                                                          ▲
       │                    Oz cloud environment                  │
       └──────────── Warp agents maintain & deploy ────────────────┘
```

| Layer | Tool | Role in this demo |
|-------|------|-------------------|
| **Warp** | Terminal + agents | Local/cloud agents, skills in `.agents/skills/` |
| **Oz** | `oz.warp.dev` | Docker environment (`demo/Dockerfile`) for cloud agents |
| **Vercel** | Edge hosting | Next.js app in `demo/web/` |
| **NVIDIA** | Blueprint | Full workflow via `setup.bat` on Windows RTX |

## Run locally

```bash
cd demo/web
npm ci
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Import this repository on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `demo/web`
3. Deploy (or use root `vercel.json` with build commands)

Optional environment variables:

- `HF_TOKEN` — HuggingFace token for FLUX models
- `NGC_API_KEY` — NVIDIA NIM
- `OZ_API_KEY` — marks Oz API as configured in `/api/status`

## Oz cloud environment

```bash
chmod +x demo/scripts/setup-oz-environment.sh
./demo/scripts/setup-oz-environment.sh
```

Or in Warp: `/create-environment` with this repo.

Docker image: `node:22-bookworm` (see `demo/Dockerfile`). **Do not use Alpine** — Oz requires glibc.

Run a cloud agent:

```bash
oz agent run-cloud --environment <ENV_ID> \
  --prompt "cd demo/web && npm run build && curl localhost:3000/api/status"
```

## API routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/status` | GET | Stack health (Warp/Oz/Vercel/NVIDIA config) |
| `/api/generate` | POST | Simulated depth-guided pipeline |

## Full native blueprint

For Blender + ComfyUI + FLUX NIM on Windows RTX, see the root [README.md](../README.md) and run `setup.bat`.
