import { NextResponse } from 'next/server';
import OzAPI from 'oz-agent-sdk';

import { getOzClient } from '@/lib/oz';

const terminalStates = new Set(['SUCCEEDED', 'FAILED', 'ERROR', 'CANCELLED']);

export async function GET(
  _request: Request,
  context: { params: Promise<{ runId: string }> },
) {
  try {
    const { runId } = await context.params;
    const client = getOzClient();
    const run = await client.agent.runs.retrieve(runId);

    return NextResponse.json({
      runId: run.run_id,
      title: run.title,
      prompt: run.prompt,
      state: run.state,
      terminal: terminalStates.has(run.state),
      createdAt: run.created_at,
      updatedAt: run.updated_at,
      startedAt: run.started_at,
      sessionLink: run.session_link,
      conversationId: run.conversation_id,
      statusMessage: run.status_message?.message,
      artifacts: run.artifacts ?? [],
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
