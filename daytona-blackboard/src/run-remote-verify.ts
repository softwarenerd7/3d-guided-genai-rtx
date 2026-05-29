/**
 * Run verification on an existing sandbox (DAYTONA_SANDBOX_ID required).
 */
import { getDaytona, logHeading } from "./lib";

const sandboxId = process.env.DAYTONA_SANDBOX_ID;
if (!sandboxId) {
  console.error("Set DAYTONA_SANDBOX_ID to an existing sandbox id.");
  process.exit(1);
}

const daytona = getDaytona();
const sandbox = await daytona.get(sandboxId);

logHeading(`Verifying sandbox ${sandbox.id}`);
const result = await sandbox.process.executeCommand("blackboard-verify.sh");
process.stdout.write(result.result ?? "");
if (result.exitCode !== 0) process.exit(result.exitCode);
