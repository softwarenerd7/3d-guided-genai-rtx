---
name: run-warp-demo
description: Start and verify the Warp/Oz/Vercel web demo for the 3D Guided GenAI blueprint
---

# Run Warp · Oz · Vercel demo

## When to use

Use this skill when asked to run, test, or deploy the interactive demo in `demo/web/`.

## Steps

1. Install dependencies:
   ```bash
   cd demo/web && npm ci
   ```

2. Start dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

3. Verify APIs:
   ```bash
   curl -s http://localhost:3000/api/status | jq .
   curl -s -X POST http://localhost:3000/api/generate \
     -H 'Content-Type: application/json' \
     -d '{"presetId":"village-winter","prompt":"test"}' | jq .
   ```

4. Production build:
   ```bash
   npm run build
   ```

## Oz cloud agent

Create environment (or use `demo/scripts/setup-oz-environment.sh`):

```bash
oz environment create \
  --name 3d-guided-genai-demo \
  --docker-image node:22-bookworm \
  --repo OWNER/3d-guided-genai-rtx \
  --setup-command "cd demo/web && npm ci"
```

Run cloud agent:

```bash
oz agent run-cloud --environment <ENV_ID> \
  --prompt "Build demo/web and confirm /api/status returns ok"
```

## Vercel deploy

- Root directory: `demo/web`
- Or use repo root `vercel.json`
- Set optional env: `HF_TOKEN`, `NGC_API_KEY`, `OZ_API_KEY`

## Native blueprint (Windows RTX only)

For full Blender + ComfyUI + FLUX NIM: run `setup.bat` on Windows with RTX GPU.
