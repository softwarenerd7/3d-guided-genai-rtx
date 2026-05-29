import { Daytona, type DaytonaConfig } from "@daytonaio/sdk";

export const SNAPSHOT_NAME =
  process.env.DAYTONA_BLACKBOARD_SNAPSHOT ?? "blackboard-stack";

export const BLACKBOARD_HOME =
  process.env.BLACKBOARD_HOME ?? "/home/daytona/blackboard";

export function getDaytona(): Daytona {
  const apiKey = process.env.DAYTONA_API_KEY;
  if (!apiKey) {
    throw new Error(
      "DAYTONA_API_KEY is required. Create one at https://app.daytona.io and copy .env.example to .env",
    );
  }

  const config: DaytonaConfig = {
    apiKey,
    apiUrl: process.env.DAYTONA_API_URL,
    target: process.env.DAYTONA_TARGET,
  };

  return new Daytona(config);
}

export function logHeading(title: string): void {
  console.log(`\n=== ${title} ===\n`);
}
