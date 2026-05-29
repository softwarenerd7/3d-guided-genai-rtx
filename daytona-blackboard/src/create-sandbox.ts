/**
 * Create a Daytona sandbox from the blackboard-stack snapshot and run verification.
 *
 *   bun run sandbox:create
 */
import type { Sandbox } from "@daytonaio/sdk";
import { BLACKBOARD_HOME, getDaytona, logHeading, SNAPSHOT_NAME } from "./lib";

const daytona = getDaytona();
let sandbox: Sandbox | undefined;

async function runRemote(command: string): Promise<void> {
  if (!sandbox) throw new Error("Sandbox not initialized");
  const result = await sandbox.process.executeCommand(command);
  if (result.exitCode !== 0) {
    throw new Error(
      `Command failed (${result.exitCode}): ${command}\n${result.result ?? ""}`,
    );
  }
  if (result.result) process.stdout.write(result.result);
}

try {
  logHeading(`Creating sandbox from snapshot: ${SNAPSHOT_NAME}`);

  sandbox = await daytona.create({
    snapshot: SNAPSHOT_NAME,
    envVars: {
      BLACKBOARD_HOME,
    },
    labels: {
      project: "blackboard-stack",
      components: "colab,electrobun,goldfishdb,cottontail",
    },
  });

  console.log(`Sandbox id: ${sandbox.id}`);

  logHeading("Refreshing repositories");
  await runRemote("blackboard-bootstrap.sh");

  logHeading("Running stack verification");
  await runRemote("blackboard-verify.sh");

  logHeading("GoldfishDB demo output");
  await runRemote(
    `cd /home/daytona/examples && bun run goldfishdb-demo.ts`,
  );

  console.log("\nSandbox is ready.");
  console.log(`  id: ${sandbox.id}`);
  console.log(`  repos: ${BLACKBOARD_HOME}`);
  console.log("\nConnect with the Daytona dashboard or SDK using this sandbox id.");
} catch (error) {
  console.error("Sandbox setup failed:", error);
  process.exitCode = 1;
} finally {
  if (process.env.DAYTONA_KEEP_SANDBOX === "1") {
    console.log("DAYTONA_KEEP_SANDBOX=1 — leaving sandbox running.");
  } else if (sandbox) {
    logHeading("Removing sandbox");
    await daytona.delete(sandbox);
  }
}
