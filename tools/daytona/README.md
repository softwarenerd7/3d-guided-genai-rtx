# Daytona sandbox for Co(lab) stack

This folder contains a provisioning script for a Daytona sandbox that sets up:

- `colab`
- `electrobun`
- `goldfishdb`
- `cottontail` (optional)

## Prerequisites

1. Export your Daytona credentials (the SDK reads these automatically):
   - `DAYTONA_API_KEY`
   - optional: `DAYTONA_API_URL`
   - optional: `DAYTONA_TARGET`
2. Install Python dependencies:

```bash
python3 -m pip install -r requirements.txt
```

## Create sandbox

```bash
python3 tools/daytona/create_blackboard_sandbox.py
```

## Useful flags

- `--dry-run` prints the full provisioning plan without calling Daytona.
- `--name my-sandbox-name` sets a custom sandbox name.
- `--workspace-dir /workspace/blackboard` changes clone destination.
- `--no-cottontail` skips cloning and bootstrapping `cottontail`.
- `--skip-bootstrap` clones repos but skips bun install/link commands.
- `--cpu 4 --memory 8 --disk 30` controls sandbox resources.

## Result

After success, repositories are available under `/workspace/blackboard` in the sandbox, and
`colab` is linked against local `electrobun` and local `goldfishdb` via `bun link`.
