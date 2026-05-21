import { NextRequest, NextResponse } from "next/server";
import { DEPTH_PRESETS, PIPELINE_STAGES } from "@/lib/pipeline";

const STAGE_DELAY_MS = 600;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest) {
  let body: { presetId?: string; prompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const preset =
    DEPTH_PRESETS.find((p) => p.id === body.presetId) ?? DEPTH_PRESETS[0];
  const prompt = body.prompt?.trim() || preset.defaultPrompt;

  const stages: { id: string; label: string; status: "complete"; ms: number }[] =
    [];

  for (const stage of PIPELINE_STAGES) {
    const start = Date.now();
    await sleep(STAGE_DELAY_MS);
    stages.push({
      id: stage.id,
      label: stage.label,
      status: "complete",
      ms: Date.now() - start,
    });
  }

  const mode =
    process.env.HF_TOKEN && process.env.NGC_API_KEY
      ? "live-nim"
      : "simulation";

  return NextResponse.json({
    ok: true,
    mode,
    prompt,
    preset: preset.id,
    depthUrl: preset.depthUrl,
    outputUrl: preset.outputUrl,
    stages,
    totalMs: stages.reduce((sum, s) => sum + s.ms, 0),
    message:
      mode === "simulation"
        ? "Simulated depth-guided generation (connect HF_TOKEN + NGC_API_KEY for live NIM)"
        : "Live NIM path configured — extend this route to call your FLUX endpoint",
  });
}
