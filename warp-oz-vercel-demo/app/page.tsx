'use client';

import { useEffect, useMemo, useState } from 'react';

type Environment = {
  uid: string;
  name?: string;
  description?: string;
  dockerImage?: string;
  setupFailed: boolean;
  lastUpdated: string;
};

type Artifact = {
  artifact_type: 'PLAN' | 'PULL_REQUEST' | 'SCREENSHOT' | 'FILE';
  created_at: string;
  data: {
    url?: string;
    branch?: string;
    artifact_uid?: string;
    title?: string;
    filename?: string;
    filepath?: string;
  };
};

type RunState = {
  runId: string;
  title: string;
  state: string;
  terminal: boolean;
  sessionLink?: string;
  statusMessage?: string;
  artifacts: Artifact[];
};

const terminalStates = new Set(['SUCCEEDED', 'FAILED', 'ERROR', 'CANCELLED']);

export default function HomePage() {
  const [prompt, setPrompt] = useState(
    'Inspect this repository, summarize failing tests, and propose one actionable fix.',
  );
  const [environmentId, setEnvironmentId] = useState('');
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [environmentsError, setEnvironmentsError] = useState<string | null>(null);

  const [run, setRun] = useState<RunState | null>(null);
  const [startingRun, setStartingRun] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  const runIsActive = useMemo(() => {
    if (!run) {
      return false;
    }

    return !terminalStates.has(run.state);
  }, [run]);

  useEffect(() => {
    const loadEnvironments = async () => {
      try {
        const response = await fetch('/api/oz/environments');
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || 'Failed to load environments');
        }

        setEnvironments(payload.environments ?? []);
      } catch (error) {
        setEnvironmentsError(
          error instanceof Error ? error.message : 'Failed to load environments',
        );
      }
    };

    void loadEnvironments();
  }, []);

  useEffect(() => {
    if (!run?.runId || run.terminal) {
      return;
    }

    const interval = setInterval(async () => {
      const response = await fetch(`/api/oz/runs/${run.runId}`);
      const payload = await response.json();

      if (!response.ok) {
        setRunError(payload.error || 'Failed to refresh run');
        return;
      }

      setRun(payload);
    }, 3000);

    return () => clearInterval(interval);
  }, [run?.runId, run?.terminal]);

  const handleStartRun = async (event: React.FormEvent) => {
    event.preventDefault();

    setRunError(null);
    setStartingRun(true);

    try {
      const response = await fetch('/api/oz/run', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          environmentId: environmentId || undefined,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Failed to start run');
      }

      setRun({
        runId: payload.runId,
        title: payload.title || 'Warp Oz run',
        state: payload.state,
        terminal: terminalStates.has(payload.state),
        sessionLink: payload.sessionLink,
        artifacts: [],
      });
    } catch (error) {
      setRunError(error instanceof Error ? error.message : 'Failed to start run');
    } finally {
      setStartingRun(false);
    }
  };

  return (
    <main>
      <h1>Warp + Oz + Vercel Working Demo</h1>
      <p className="muted">
        This app runs on Vercel, uses server-side API routes to call the Oz API,
        and provides a thin dashboard for launching and monitoring Warp cloud
        agent runs.
      </p>

      <div className="grid two">
        <section className="card">
          <h2>1) Launch a cloud run</h2>
          <form onSubmit={handleStartRun} className="grid">
            <div>
              <label htmlFor="prompt">Prompt</label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="environmentId">Environment ID (optional)</label>
              <input
                id="environmentId"
                value={environmentId}
                onChange={(event) => setEnvironmentId(event.target.value)}
                placeholder="Falls back to OZ_ENVIRONMENT_ID"
              />
            </div>

            <div className="inline">
              <button type="submit" disabled={startingRun || runIsActive}>
                {startingRun ? 'Starting…' : 'Start Oz Run'}
              </button>
              <small className="muted">
                Active polling every 3 seconds once run starts.
              </small>
            </div>
          </form>

          {runError ? (
            <p>
              <strong>Error:</strong> {runError}
            </p>
          ) : null}
        </section>

        <aside className="card">
          <h2>2) Available environments</h2>
          {environmentsError ? (
            <p>
              <strong>Error:</strong> {environmentsError}
            </p>
          ) : environments.length === 0 ? (
            <p className="muted">No environments found (or still loading).</p>
          ) : (
            <ul>
              {environments.map((environment) => (
                <li key={environment.uid}>
                  <strong>{environment.name || environment.uid}</strong>
                  <br />
                  <small className="muted">{environment.uid}</small>
                  {environment.setupFailed ? (
                    <>
                      <br />
                      <small>Setup failed in latest run</small>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      <section className="card">
        <h2>3) Run status</h2>
        {!run ? (
          <p className="muted">No run started yet.</p>
        ) : (
          <div className="grid">
            <div className="inline">
              <strong>{run.title}</strong>
              <span className="status-badge">{run.state}</span>
            </div>

            <small className="muted">Run ID: {run.runId}</small>

            {run.sessionLink ? (
              <p>
                Session: <a href={run.sessionLink}>{run.sessionLink}</a>
              </p>
            ) : null}

            {run.statusMessage ? (
              <pre>{run.statusMessage}</pre>
            ) : (
              <p className="muted">No status message yet.</p>
            )}

            <div>
              <strong>Artifacts</strong>
              {run.artifacts.length === 0 ? (
                <p className="muted">No artifacts available yet.</p>
              ) : (
                <ul>
                  {run.artifacts.map((artifact, index) => {
                    const key = `${artifact.artifact_type}-${index}`;

                    if (artifact.artifact_type === 'PULL_REQUEST') {
                      return (
                        <li key={key}>
                          PR on branch <code>{artifact.data.branch}</code>{' '}
                          {artifact.data.url ? (
                            <a href={artifact.data.url}>open link</a>
                          ) : null}
                        </li>
                      );
                    }

                    if (artifact.artifact_type === 'PLAN') {
                      return (
                        <li key={key}>
                          Plan {artifact.data.title ? `(${artifact.data.title})` : ''}{' '}
                          {artifact.data.url ? (
                            <a href={artifact.data.url}>open plan</a>
                          ) : null}
                        </li>
                      );
                    }

                    if (artifact.artifact_type === 'FILE') {
                      return (
                        <li key={key}>
                          File <code>{artifact.data.filename || artifact.data.filepath}</code>
                        </li>
                      );
                    }

                    return <li key={key}>Screenshot artifact</li>;
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
