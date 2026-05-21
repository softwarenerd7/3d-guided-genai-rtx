import OzAPI from 'oz-agent-sdk';

let cachedClient: OzAPI | undefined;

function getRequiredEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getDefaultEnvironmentId(): string | undefined {
  return process.env.OZ_ENVIRONMENT_ID;
}

export function getDefaultModelId(): string | undefined {
  return process.env.OZ_MODEL_ID;
}

export function getOzClient(): OzAPI {
  if (cachedClient) {
    return cachedClient;
  }

  cachedClient = new OzAPI({
    apiKey: getRequiredEnvVar('WARP_API_KEY'),
    timeout: 30_000,
    maxRetries: 2,
  });

  return cachedClient;
}
