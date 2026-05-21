"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { DEPTH_PRESETS, PIPELINE_STAGES } from "@/lib/pipeline";

type GenerateResponse = {
  ok: boolean;
  mode: string;
  prompt: string;
  depthUrl: string;
  outputUrl: string;
  stages: { id: string; label: string; status: string; ms: number }[];
  message: string;
};

export function PipelineDemo() {
  const [presetId, setPresetId] = useState<string>(DEPTH_PRESETS[0].id);
  const [prompt, setPrompt] = useState<string>(DEPTH_PRESETS[0].defaultPrompt);
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const preset =
    DEPTH_PRESETS.find((p) => p.id === presetId) ?? DEPTH_PRESETS[0];

  const onPresetChange = (id: string) => {
    const next = DEPTH_PRESETS.find((p) => p.id === id);
    if (next) {
      setPresetId(id);
      setPrompt(next.defaultPrompt);
    }
    setResult(null);
    setError(null);
  };

  const runPipeline = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    for (const stage of PIPELINE_STAGES) {
      setActiveStage(stage.id);
      await new Promise((r) => setTimeout(r, 500));
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId, prompt }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data: GenerateResponse = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setActiveStage(null);
      setLoading(false);
    }
  }, [presetId, prompt]);

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className="text-xl font-semibold mb-1">Depth-guided generation</h2>
      <p className="text-[var(--muted)] text-sm mb-6">
        Simulates the Blender → ComfyUI → FLUX NIM pipeline. Select a depth
        preset, edit the prompt, and run the workflow.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <label className="block text-sm font-medium">Depth preset</label>
          <select
            value={presetId}
            onChange={(e) => onPresetChange(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm"
            disabled={loading}
          >
            {DEPTH_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <label className="block text-sm font-medium">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm resize-y"
            disabled={loading}
          />

          <button
            type="button"
            onClick={runPipeline}
            disabled={loading}
            className="w-full rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-dim)] text-black font-semibold py-3 transition-colors disabled:opacity-50"
          >
            {loading ? "Running pipeline…" : "Run depth-guided generation"}
          </button>

          {error && (
            <p className="text-red-400 text-sm" role="alert">
              {error}
            </p>
          )}
          {result && (
            <p className="text-[var(--muted)] text-xs font-mono">{result.message}</p>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {PIPELINE_STAGES.map((stage) => (
              <span
                key={stage.id}
                className={`text-xs px-2 py-1 rounded-full border ${
                  activeStage === stage.id
                    ? "border-[var(--accent)] bg-[var(--accent)]/20 pipeline-active"
                    : result?.stages.some((s) => s.id === stage.id)
                      ? "border-[var(--accent)] text-[var(--accent)]"
                      : "border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {stage.tool}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <figure className="rounded-xl overflow-hidden border border-[var(--border)] aspect-square relative bg-black/40">
              <Image
                src={preset.depthUrl}
                alt="Depth map input"
                fill
                className="object-cover opacity-80"
                sizes="256px"
                unoptimized
              />
              <figcaption className="absolute bottom-0 inset-x-0 bg-black/70 text-xs px-2 py-1">
                Depth map
              </figcaption>
            </figure>
            <figure className="rounded-xl overflow-hidden border border-[var(--border)] aspect-square relative bg-black/40">
              {(result?.outputUrl ?? preset.outputUrl) && (
                <Image
                  src={result?.outputUrl ?? preset.outputUrl}
                  alt="Generated output"
                  fill
                  className="object-cover"
                  sizes="256px"
                  unoptimized
                />
              )}
              <figcaption className="absolute bottom-0 inset-x-0 bg-black/70 text-xs px-2 py-1">
                {result ? `Output (${result.mode})` : "Output preview"}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
