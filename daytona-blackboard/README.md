# Daytona sandbox — Blackboard stack

Reproducible [Daytona](https://www.daytona.io/) sandbox for developing and validating the Blackboard open-source stack:

| Project | Role |
| --- | --- |
| [Co(lab)](https://github.com/blackboardsh/colab) | Hybrid browser + code editor (Electrobun desktop app) |
| [Electrobun](https://github.com/blackboardsh/electrobun) | TypeScript desktop app framework (Bun + native webviews) |
| [GoldfishDB](https://github.com/blackboardsh/goldfishdb) | Encrypted in-memory document DB (powers Co(lab) settings) |
| [Cottontail](https://github.com/blackboardsh/cottontail) | Zig + QuickJS runtime and Electrobun CLI experiments |

Co(lab) depends on Electrobun and GoldfishDB; Cottontail is the next-generation runtime that can drive Electrobun builds from a sibling checkout.

## What you get

- **Dockerfile** — Linux image with Bun, Node 20, and Electrobun/Cottontail build dependencies
- **Bootstrap** — Clones all four repos under `/home/daytona/blackboard`
- **Verification** — Runs GoldfishDB tests, Cottontail tests, Electrobun unit tests, and a GoldfishDB demo
- **Daytona SDK scripts** — Create a snapshot and spin up a sandbox from TypeScript

> **Note:** Co(lab) and Electrobun are desktop apps. The sandbox is optimized for **headless development** (install, unit tests, GoldfishDB, Cottontail). Running GUI windows inside Daytona is not the primary goal.

## Prerequisites

1. [Daytona account](https://app.daytona.io) and API key
2. [Bun](https://bun.sh) on your machine (for local scripts)
3. Optional: [Daytona CLI](https://www.daytona.io/docs/en/tools/cli) for snapshot builds without the SDK

## Quick start

```bash
cd daytona-blackboard
cp .env.example .env
# Edit .env and set DAYTONA_API_KEY

bun install
```

### Option A — Daytona SDK (recommended)

**1. Create the snapshot** (builds from `Dockerfile`, clones repos, runs quick verify):

```bash
bun run snapshot:create
```

**2. Create a sandbox and run full verification:**

```bash
bun run sandbox:create
```

Keep the sandbox running for manual work:

```bash
DAYTONA_KEEP_SANDBOX=1 bun run sandbox:create
```

**3. Re-verify an existing sandbox:**

```bash
DAYTONA_SANDBOX_ID=<sandbox-id> bun run sandbox:verify
```

### Option B — Daytona CLI

```bash
daytona snapshot create blackboard-stack --dockerfile ./Dockerfile
daytona sandbox create --snapshot blackboard-stack
```

Then in the sandbox shell:

```bash
blackboard-bootstrap.sh
blackboard-verify.sh
```

## Local development (no Daytona)

Bootstrap clones into `./blackboard/` next to this folder:

```bash
bun run bootstrap
bun run verify
bun run demo:goldfishdb
```

## Layout inside the sandbox

```
/home/daytona/blackboard/
  colab/          # Co(lab) — bun install, electrobun dev (needs display for GUI)
  electrobun/     # Framework — package/ for bun run test:unit
  goldfishdb/     # DB — bun/npm test
  cottontail/     # Runtime — bun run test
/home/daytona/examples/
  goldfishdb-demo.ts
```

## Environment variables

| Variable | Description |
| --- | --- |
| `DAYTONA_API_KEY` | Required for SDK scripts |
| `DAYTONA_BLACKBOARD_SNAPSHOT` | Snapshot name (default: `blackboard-stack`) |
| `BLACKBOARD_HOME` | Repo root in sandbox (default: `/home/daytona/blackboard`) |
| `DAYTONA_KEEP_SANDBOX` | Set to `1` to avoid deleting sandbox after `sandbox:create` |
| `DAYTONA_SANDBOX_ID` | Existing sandbox for `sandbox:verify` |

## Links

- [GoldfishDB](https://github.com/blackboardsh/goldfishdb)
- [Electrobun docs](https://docs.electrobunny.ai/electrobun/)
- [Co(lab)](https://blackboard.sh/colab/)
- [Daytona snapshots](https://www.daytona.io/docs/en/snapshots/)
