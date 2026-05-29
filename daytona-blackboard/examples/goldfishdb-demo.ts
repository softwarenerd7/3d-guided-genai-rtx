/**
 * Minimal GoldfishDB smoke test for Daytona sandboxes.
 * Co(lab) uses the same library for encrypted local settings storage.
 */
import DB from "goldfishdb";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const schema = {
  v: 1,
  stores: {
    workspaces: {
      type: "collection" as const,
      schema: {
        name: { type: "string" as const, required: true },
        slug: { type: "string" as const, required: true },
      },
    },
  },
};

const dataDir = join(import.meta.dir, "..", ".data", "goldfishdb-demo");
rmSync(dataDir, { recursive: true, force: true });
mkdirSync(dataDir, { recursive: true });

const db = new DB<typeof schema>().init({
  schemaHistory: [{ v: 1, schema, migrationSteps: false }],
  db_folder: dataDir,
});

db.collection("workspaces").insert({
  name: "Daytona Sandbox",
  slug: "daytona-sandbox",
});

const all = db.collection("workspaces").query({
  where: (doc) => doc.slug === "daytona-sandbox",
});

if (all.data.length !== 1 || all.data[0]?.name !== "Daytona Sandbox") {
  console.error("GoldfishDB demo failed:", { all });
  process.exit(1);
}

db.close();

console.log(
  JSON.stringify(
    {
      ok: true,
      message: "GoldfishDB read/write verified",
      workspace: all.data[0],
      db_folder: dataDir,
    },
    null,
    2,
  ),
);
