/**
 * Create (or rebuild) a Daytona snapshot from ./Dockerfile.
 *
 * Requires DAYTONA_API_KEY. Optional: DAYTONA_BLACKBOARD_SNAPSHOT name.
 *
 *   bun run snapshot:create
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Image } from "@daytonaio/sdk";
import { getDaytona, logHeading, SNAPSHOT_NAME } from "./lib";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dockerfile = readFileSync(join(root, "Dockerfile"), "utf8");

const image = Image.fromDockerfile(dockerfile)
  .workdir("/home/daytona/blackboard")
  .env({
    BLACKBOARD_HOME: "/home/daytona/blackboard",
  });

const daytona = getDaytona();

logHeading(`Creating snapshot: ${SNAPSHOT_NAME}`);

await daytona.snapshot.create(
  {
    name: SNAPSHOT_NAME,
    image,
  },
  {
    onLogs: (chunk) => process.stdout.write(chunk),
  },
);

console.log(`\nSnapshot ready: ${SNAPSHOT_NAME}`);
console.log("Create a sandbox with: bun run sandbox:create");
