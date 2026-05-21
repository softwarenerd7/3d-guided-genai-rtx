const OZ_COMMAND = `oz environment create \\
  --name "3d-guided-genai-demo" \\
  --docker-image node:22-bookworm \\
  --repo YOUR_ORG/3d-guided-genai-rtx \\
  --setup-command "cd demo/web && npm ci" \\
  --setup-command "pip install -r requirements.txt" \\
  --description "NVIDIA blueprint + Warp/Oz/Vercel demo"`;

const OZ_RUN = `oz agent run-cloud \\
  --environment <ENV_ID> \\
  --prompt "Run the demo: cd demo/web && npm run build && verify API routes"`;

const VERCEL_DEPLOY = `cd demo/web
npm ci && npm run build
npx vercel --prod
# Or connect the repo at vercel.com with Root Directory: demo/web`;

const WARP_LOCAL = `# In Warp terminal
/cloud-agent
# Or local Oz agent:
oz agent run --prompt "Start demo/web dev server" --share`;

export function SetupGuide() {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className="text-xl font-semibold mb-4">Warp · Oz · Vercel setup</h2>

      <div className="space-y-6 text-sm">
        <div>
          <h3 className="font-semibold text-[var(--warp)] mb-2">1. Warp (local ADE)</h3>
          <p className="text-[var(--muted)] mb-2">
            Install Warp from{" "}
            <a
              href="https://www.warp.dev/"
              className="text-[var(--warp)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              warp.dev
            </a>
            . Use <code className="font-mono text-xs bg-black/30 px-1 rounded">/cloud-agent</code>{" "}
            or Oz CLI for agents. Skills live in{" "}
            <code className="font-mono text-xs bg-black/30 px-1 rounded">.agents/skills/</code>.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs font-mono border border-[var(--border)]">
            {WARP_LOCAL}
          </pre>
        </div>

        <div>
          <h3 className="font-semibold text-[var(--oz)] mb-2">2. Oz (cloud environment)</h3>
          <p className="text-[var(--muted)] mb-2">
            Create an environment at{" "}
            <a
              href="https://oz.warp.dev/"
              className="text-[var(--oz)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              oz.warp.dev
            </a>{" "}
            or via CLI. Uses <code className="font-mono text-xs bg-black/30 px-1 rounded">demo/Dockerfile</code>{" "}
            (glibc-based node:22-bookworm).
          </p>
          <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs font-mono border border-[var(--border)]">
            {OZ_COMMAND}
          </pre>
          <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs font-mono border border-[var(--border)] mt-2">
            {OZ_RUN}
          </pre>
        </div>

        <div>
          <h3 className="font-semibold mb-2">3. Vercel (deploy UI)</h3>
          <p className="text-[var(--muted)] mb-2">
            Deploy the Next.js app. Set root directory to{" "}
            <code className="font-mono text-xs bg-black/30 px-1 rounded">demo/web</code>.
            Optional secrets: <code className="font-mono text-xs">HF_TOKEN</code>,{" "}
            <code className="font-mono text-xs">NGC_API_KEY</code>,{" "}
            <code className="font-mono text-xs">OZ_API_KEY</code>.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs font-mono border border-[var(--border)]">
            {VERCEL_DEPLOY}
          </pre>
        </div>

        <div>
          <h3 className="font-semibold text-[var(--accent)] mb-2">
            4. NVIDIA blueprint (full fidelity)
          </h3>
          <p className="text-[var(--muted)]">
            On Windows + RTX GPU, run{" "}
            <code className="font-mono text-xs bg-black/30 px-1 rounded">setup.bat</code>{" "}
            for Blender + ComfyUI + FLUX NIM. This web demo simulates that pipeline for
            cloud/Vercel audiences.
          </p>
        </div>
      </div>
    </section>
  );
}
