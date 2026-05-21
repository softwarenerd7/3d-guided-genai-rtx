# Warp + Oz + Vercel Demo

This is a working end-to-end demo of a Warp development workflow using:

- **Warp** for local/cloud agent operations
- **Oz** for cloud run orchestration (via `oz-agent-sdk`)
- **Vercel** for hosting a control-plane style web app

The app is a Next.js dashboard with server-side API routes that:

1. launch cloud agent runs,
2. fetch run state + artifacts, and
3. list available Oz environments.

## Architecture

- `app/page.tsx`: dashboard to launch and monitor runs
- `app/api/oz/run/route.ts`: POST endpoint to create runs
- `app/api/oz/runs/[runId]/route.ts`: GET endpoint to poll status
- `app/api/oz/environments/route.ts`: GET endpoint for available environments
- `lib/oz.ts`: shared Oz SDK client and env helpers

## Prerequisites

1. Warp account and Oz access.
2. A cloud environment id (`env_...`) created in Oz.
3. Oz API key (`WARP_API_KEY`).
4. Node.js 20+.

## 1) Create an Oz environment

Use Warp's guided setup (`/create-environment`) or CLI:

```bash
oz environment create \
  --name warp-oz-vercel-demo \
  --docker-image warpdotdev/dev-base:latest \
  --repo owner/repo \
  --setup-command "npm ci"
```

Capture the returned `env_...` id.

## 2) Configure local environment

```bash
cp .env.example .env.local
```

Set values in `.env.local`:

- `WARP_API_KEY` (required)
- `OZ_ENVIRONMENT_ID` (recommended)
- `OZ_MODEL_ID` (optional)

## 3) Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## 4) Deploy to Vercel

1. Import this folder as a Vercel project.
2. Set project environment variables:
   - `WARP_API_KEY`
   - `OZ_ENVIRONMENT_ID`
   - `OZ_MODEL_ID` (optional)
3. Deploy.

After deploy, the same dashboard can launch and monitor Oz runs from Vercel-hosted API routes.

## Example test prompt

```text
Inspect this repository, summarize failing tests, and propose one actionable fix.
```

## Notes

- The API key is only used server-side in Next.js route handlers.
- Run status polling stops automatically once the run reaches a terminal state.
- Artifacts (plans/PRs/files/screenshots) are shown when available.
