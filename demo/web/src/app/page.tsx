import { PipelineDemo } from "@/components/PipelineDemo";
import { SetupGuide } from "@/components/SetupGuide";
import { StackStatus } from "@/components/StackStatus";

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--muted)] mb-1">
              Warp · Oz · Vercel
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              3D Guided GenAI Demo
            </h1>
          </div>
          <nav className="flex gap-3 text-sm">
            <a
              href="https://docs.warp.dev/agent-platform"
              className="text-[var(--warp)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Warp docs
            </a>
            <a
              href="https://oz.warp.dev/"
              className="text-[var(--oz)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Oz
            </a>
            <a
              href="https://github.com/NVIDIA-AI-Blueprints/3d-guided-genai-rtx"
              className="text-[var(--accent)] hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Blueprint
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <p className="text-[var(--muted)] leading-relaxed max-w-3xl">
          End-to-end demo of NVIDIA&apos;s{" "}
          <strong className="text-[var(--foreground)]">
            3D Guided Generative AI Blueprint
          </strong>{" "}
          on the Warp agentic development stack:{" "}
          <span className="text-[var(--warp)]">Warp</span> for local/cloud agents,{" "}
          <span className="text-[var(--oz)]">Oz</span> for reproducible cloud
          environments, and{" "}
          <span className="text-[var(--vercel)]">Vercel</span> for this interactive
          web UI.
        </p>

        <div className="grid gap-4 sm:grid-cols-4 text-center text-xs">
          {[
            { label: "Blender", sub: "Depth layout" },
            { label: "ComfyUI", sub: "Workflow" },
            { label: "FLUX NIM", sub: "RTX inference" },
            { label: "Vercel UI", sub: "This demo" },
          ].map((step, i) => (
            <div
              key={step.label}
              className="rounded-xl border border-[var(--border)] py-3 px-2 bg-[var(--surface-elevated)]"
            >
              <span className="text-[var(--muted)]">{i + 1}.</span>{" "}
              <span className="font-semibold block">{step.label}</span>
              <span className="text-[var(--muted)]">{step.sub}</span>
            </div>
          ))}
        </div>

        <PipelineDemo />
        <StackStatus />
        <SetupGuide />
      </main>

      <footer className="border-t border-[var(--border)] mt-16 py-8 text-center text-xs text-[var(--muted)]">
        NVIDIA 3D Guided GenAI Blueprint · Warp Oz Platform · Deployed via Vercel
      </footer>
    </div>
  );
}
