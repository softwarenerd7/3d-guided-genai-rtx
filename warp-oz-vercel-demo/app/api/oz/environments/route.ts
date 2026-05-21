import { NextResponse } from 'next/server';
import OzAPI from 'oz-agent-sdk';

import { getOzClient } from '@/lib/oz';

export async function GET() {
  try {
    const client = getOzClient();
    const response = await client.agent.listEnvironments({
      sort_by: 'last_updated',
    });

    return NextResponse.json({
      environments: response.environments.map((environment) => ({
        uid: environment.uid,
        name: environment.config.name,
        description: environment.config.description,
        dockerImage: environment.config.docker_image,
        setupFailed: environment.setup_failed,
        lastUpdated: environment.last_updated,
      })),
    });
  } catch (error) {
    if (error instanceof OzAPI.APIError) {
      return NextResponse.json(
        {
          error: error.message,
          status: error.status,
        },
        { status: error.status || 500 },
      );
    }

    const message = error instanceof Error ? error.message : 'Unexpected error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
