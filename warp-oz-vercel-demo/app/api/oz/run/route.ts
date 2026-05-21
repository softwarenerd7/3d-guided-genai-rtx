import { NextResponse } from 'next/server';
import OzAPI from 'oz-agent-sdk';
import { z } from 'zod';

import { getDefaultEnvironmentId, getDefaultModelId, getOzClient } from '@/lib/oz';

const runRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  environmentId: z.string().min(1).optional(),
  modelId: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
});

export async function POST(request: Request) {
  try {
    const payload = runRequestSchema.parse(await request.json());
    const environmentId = payload.environmentId ?? getDefaultEnvironmentId();

    if (!environmentId) {
      return NextResponse.json(
        {
          error:
            'No environment id provided. Pass environmentId in the request body or set OZ_ENVIRONMENT_ID.',
        },
        { status: 400 },
      );
    }

    const client = getOzClient();
    const runResponse = await client.agent.run({
      prompt: payload.prompt,
      config: {
        environment_id: environmentId,
        model_id: payload.modelId ?? getDefaultModelId(),
        name: payload.name ?? 'warp-oz-vercel-demo',
        harness: {
          type: 'oz',
        },
      },
    });

    const run = await client.agent.runs.retrieve(runResponse.run_id);

    return NextResponse.json(
      {
        runId: runResponse.run_id,
        state: run.state,
        title: run.title,
        sessionLink: run.session_link,
        conversationId: run.conversation_id,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid request payload',
          issues: error.issues,
        },
        { status: 400 },
      );
    }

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
