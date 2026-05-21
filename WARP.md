# Warp agent context — 3D Guided GenAI + Oz + Vercel

This repository is NVIDIA's **3D Guided Generative AI Blueprint** with an added **Warp/Oz/Vercel demo** under `demo/`.

## Repository layout

| Path | Purpose |
|------|---------|
| `package/` | Windows installer: Blender, ComfyUI, FLUX NIM (native RTX workflow) |
| `demo/web/` | Next.js UI — deploy to **Vercel**, simulates depth-guided pipeline |
| `demo/Dockerfile` | **Oz** cloud environment image (`node:22-bookworm`, glibc) |
| `demo/scripts/setup-oz-environment.sh` | Helper to create Oz environment via CLI |
| `.agents/skills/` | Warp/Oz **skills** for running and deploying the demo |

## Quick commands

```bash
# Local web demo
cd demo/web && npm ci && npm run dev

# Production build (Vercel uses same)
cd demo/web && npm run build

# Oz environment (after `oz` CLI login)
./demo/scripts/setup-oz-environment.sh
```

## Agent tasks

- **Extend demo API**: `demo/web/src/app/api/generate/route.ts` — wire live FLUX NIM when `HF_TOKEN` + `NGC_API_KEY` are set.
- **Oz cloud runs**: Use environment with `demo/Dockerfile` base image; setup `cd demo/web && npm ci`.
- **Vercel deploy**: Root `vercel.json` points build to `demo/web`.
- **Native blueprint**: Windows only — `setup.bat` for full Blender + ComfyUI + NIM.

## Secrets (Oz Agent Secrets / Vercel env)

- `HF_TOKEN` — HuggingFace (FLUX model access)
- `NGC_API_KEY` — NVIDIA NIM registry (auto on RTX Windows; set manually for API)
- `OZ_API_KEY` — Oz API programmatic triggers
- `VERCEL_TOKEN` — Vercel CLI deploy from Oz agents

## MCP

- **Cg-api** — NVIDIA API catalog; authenticate in Cursor for NIM-related tooling.
