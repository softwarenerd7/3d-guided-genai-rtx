#!/usr/bin/env python3
"""Provision a Daytona sandbox for the Blackboard stack.

This script creates a Daytona sandbox, clones:
  - colab
  - electrobun
  - goldfishdb
  - cottontail (optional)

Then it bootstraps Bun dependencies and links local packages so `colab`
can consume the local `electrobun` and `goldfishdb` checkouts.
"""

from __future__ import annotations

import argparse
import json
import shlex
import sys
from dataclasses import dataclass

from daytona import CreateSandboxFromImageParams, Daytona, Image, Resources


@dataclass(frozen=True)
class Repository:
    name: str
    url: str


REPOSITORIES: tuple[Repository, ...] = (
    Repository(name="colab", url="https://github.com/blackboardsh/colab.git"),
    Repository(name="electrobun", url="https://github.com/blackboardsh/electrobun.git"),
    Repository(name="goldfishdb", url="https://github.com/blackboardsh/goldfishdb.git"),
    Repository(name="cottontail", url="https://github.com/blackboardsh/cottontail.git"),
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Create a Daytona sandbox for colab/electrobun/goldfishdb.")
    parser.add_argument("--name", default="blackboard-colab-stack", help="Sandbox name.")
    parser.add_argument(
        "--workspace-dir",
        default="/workspace/blackboard",
        help="Directory inside the sandbox where repositories are cloned.",
    )
    parser.add_argument("--cpu", type=int, default=4, help="Sandbox CPU cores.")
    parser.add_argument("--memory", type=int, default=8, help="Sandbox memory in GiB.")
    parser.add_argument("--disk", type=int, default=30, help="Sandbox disk size in GiB.")
    parser.add_argument(
        "--auto-stop-interval",
        type=int,
        default=120,
        help="Auto-stop interval in minutes (0 disables auto-stop).",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=1200,
        help="Sandbox create timeout in seconds.",
    )
    parser.add_argument(
        "--no-cottontail",
        action="store_true",
        help="Skip cloning and bootstrapping cottontail.",
    )
    parser.add_argument(
        "--skip-bootstrap",
        action="store_true",
        help="Clone repositories only; skip bun install/link/setup commands.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print plan without calling the Daytona API.",
    )
    return parser.parse_args()


def build_image() -> Image:
    apt_packages = (
        "build-essential cmake curl git pkg-config "
        "libgtk-3-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev"
    )
    return (
        Image.debian_slim("3.12")
        .run_commands(
            "apt-get update",
            f"DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends {apt_packages}",
            "rm -rf /var/lib/apt/lists/*",
            "curl -fsSL https://bun.sh/install | bash",
            "ln -sf /root/.bun/bin/bun /usr/local/bin/bun",
        )
        .workdir("/workspace")
    )


def build_bootstrap_commands(workspace_dir: str, include_cottontail: bool) -> list[tuple[str, str]]:
    commands: list[tuple[str, str]] = [
        (f"{workspace_dir}/electrobun/package", "bun install"),
        (f"{workspace_dir}/electrobun/package", "bun link"),
        (f"{workspace_dir}/goldfishdb", "bun install"),
        (f"{workspace_dir}/goldfishdb", "bun link"),
        (f"{workspace_dir}/colab", "bun install"),
        (f"{workspace_dir}/colab", "bun link electrobun"),
        (f"{workspace_dir}/colab", "bun link goldfishdb"),
    ]
    if include_cottontail:
        commands.extend(
            [
                (f"{workspace_dir}/cottontail", "bun install"),
                (f"{workspace_dir}/cottontail", "bun run setup"),
            ]
        )
    return commands


def run_command(sandbox, command: str, cwd: str) -> None:
    print(f"→ {command} (cwd={cwd})")
    result = sandbox.process.exec(command, cwd=cwd, timeout=1800)
    if result.exit_code != 0:
        raise RuntimeError(
            f"Command failed (exit {result.exit_code}) in {cwd}: {command}\n"
            f"--- stdout/stderr ---\n{result.result}"
        )


def dry_run_report(args: argparse.Namespace, include_repos: list[Repository], commands: list[tuple[str, str]]) -> None:
    report = {
        "sandbox_name": args.name,
        "workspace_dir": args.workspace_dir,
        "resources": {"cpu": args.cpu, "memory": args.memory, "disk": args.disk},
        "auto_stop_interval_minutes": args.auto_stop_interval,
        "repos": [{"name": repo.name, "url": repo.url} for repo in include_repos],
        "bootstrap_commands": [
            {"cwd": cwd, "command": command}
            for cwd, command in commands
        ],
    }
    print(json.dumps(report, indent=2))


def main() -> int:
    args = parse_args()
    include_cottontail = not args.no_cottontail
    include_repos = [repo for repo in REPOSITORIES if include_cottontail or repo.name != "cottontail"]
    bootstrap_commands = build_bootstrap_commands(args.workspace_dir, include_cottontail)

    if args.dry_run:
        dry_run_report(args, include_repos, bootstrap_commands)
        return 0

    params = CreateSandboxFromImageParams(
        name=args.name,
        language="typescript",
        image=build_image(),
        resources=Resources(cpu=args.cpu, memory=args.memory, disk=args.disk),
        auto_stop_interval=args.auto_stop_interval,
        labels={
            "stack": "blackboard",
            "primary_repo": "colab",
        },
    )

    print("Creating Daytona sandbox...")
    daytona = Daytona()
    sandbox = daytona.create(params=params, timeout=args.timeout)
    print(f"Sandbox created: id={sandbox.id} name={sandbox.name}")
    print(f"Sandbox workdir: {sandbox.get_work_dir()}")

    print(f"Ensuring workspace directory exists: {args.workspace_dir}")
    run_command(sandbox, f"mkdir -p {shlex.quote(args.workspace_dir)}", cwd="/")

    for repo in include_repos:
        clone_path = f"{args.workspace_dir}/{repo.name}"
        print(f"Cloning {repo.url} -> {clone_path}")
        sandbox.git.clone(repo.url, clone_path)

    if not args.skip_bootstrap:
        print("Bootstrapping repository dependencies...")
        for cwd, command in bootstrap_commands:
            run_command(sandbox, command, cwd=cwd)

    print("\nSandbox is ready.")
    print(f"- Repos root: {args.workspace_dir}")
    print(f"- Start Co(lab): cd {args.workspace_dir}/colab && bun run dev")
    if include_cottontail:
        print(f"- Cottontail smoke: cd {args.workspace_dir}/cottontail && bun run dev")
    print("- Electrobun source: cd {0}/electrobun/package".format(args.workspace_dir))
    print("- GoldfishDB source: cd {0}/goldfishdb".format(args.workspace_dir))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        print("\nInterrupted.", file=sys.stderr)
        raise SystemExit(130)
