import { NextResponse } from "next/server";

export async function GET() {
  const hfToken = Boolean(process.env.HF_TOKEN);
  const ngcKey = Boolean(process.env.NGC_API_KEY);
  const vercelEnv = process.env.VERCEL === "1";
  const ozApiKey = Boolean(process.env.OZ_API_KEY);

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    deployment: {
      platform: vercelEnv ? "vercel" : "local",
      region: process.env.VERCEL_REGION ?? "local",
      url: process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000",
    },
    stack: {
      warp: {
        configured: true,
        note: "Run agents locally in Warp or via Oz cloud mode",
      },
      oz: {
        configured: ozApiKey,
        note: ozApiKey
          ? "OZ_API_KEY set — cloud agents can be triggered via API"
          : "Set OZ_API_KEY in Oz Agent Secrets for programmatic runs",
      },
      vercel: {
        configured: vercelEnv || process.env.NODE_ENV === "development",
        note: vercelEnv
          ? "Deployed on Vercel"
          : "Run `npm run dev` locally or deploy with Vercel CLI",
      },
      nvidia: {
        hfToken,
        ngcKey,
        mode:
          hfToken && ngcKey
            ? "live-nim"
            : hfToken
              ? "hf-ready"
              : "demo-simulation",
        note:
          hfToken && ngcKey
            ? "Live FLUX NIM credentials detected"
            : "Demo uses simulated pipeline; set HF_TOKEN + NGC_API_KEY for live inference",
      },
    },
    blueprint: {
      name: "3D Guided Generative AI Blueprint",
      repo: "NVIDIA-AI-Blueprints/3d-guided-genai-rtx",
      nativePlatform: "Windows + NVIDIA RTX GPU",
    },
  });
}
