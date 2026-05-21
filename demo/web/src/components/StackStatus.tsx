"use client";

import { useEffect, useState } from "react";
import { STACK_SERVICES } from "@/lib/pipeline";

type StatusPayload = {
  ok: boolean;
  deployment: { platform: string; region: string; url: string };
  stack: Record<
    string,
    { configured: boolean; note: string }
  >;
};

const SERVICE_COLORS: Record<string, string> = {
  warp: "var(--warp)",
  oz: "var(--oz)",
  vercel: "var(--vercel)",
  nvidia: "var(--accent)",
};

export function StackStatus() {
  const [status, setStatus] = useState<StatusPayload | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className="text-xl font-semibold mb-4">Stack status</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {STACK_SERVICES.map((svc) => {
          const live = status?.stack?.[svc.id];
          const configured = live?.configured ?? svc.id === "warp";
          return (
            <div
              key={svc.id}
              className="rounded-xl border border-[var(--border)] p-4 bg-[var(--surface-elevated)]"
              style={{ borderLeftColor: SERVICE_COLORS[svc.id], borderLeftWidth: 3 }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold">{svc.name}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    configured
                      ? "bg-green-900/50 text-green-300"
                      : "bg-amber-900/50 text-amber-300"
                  }`}
                >
                  {configured ? "ready" : "configure"}
                </span>
              </div>
              <p className="text-[var(--muted)] text-xs mb-2">{svc.role}</p>
              {live?.note && (
                <p className="text-xs font-mono text-[var(--muted)]">{live.note}</p>
              )}
              <a
                href={svc.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[var(--warp)] hover:underline mt-2 inline-block"
              >
                Documentation →
              </a>
            </div>
          );
        })}
      </div>
      {status?.deployment && (
        <p className="mt-4 text-xs text-[var(--muted)] font-mono">
          Platform: {status.deployment.platform} · Region:{" "}
          {status.deployment.region} · {status.deployment.url}
        </p>
      )}
    </section>
  );
}
