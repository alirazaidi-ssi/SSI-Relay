/**
 * Resolve API base URL:
 * - `NEXT_PUBLIC_API_URL`: optional override (split local dev: Next on :3000, API on :8000)
 * - Browser (deployed): same-origin `""` → `/api/v1/...` via root `vercel.json` rewrite
 * - Server / SSR: `BACKEND_URL` from Vercel service binding (do not set manually)
 * - Server / local: `http://localhost:8000`
 */
export function getApiBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  if (typeof window === "undefined") {
    const bound = process.env.BACKEND_URL?.trim();
    if (bound) return bound.replace(/\/$/, "");
    return "http://localhost:8000";
  }

  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    return "http://localhost:8000";
  }
  return "";
}

const API_URL = getApiBaseUrl();

export type ScenarioMeta = {
  id: string;
  title: string;
  description: string;
  departing_role: string;
  company: string;
  artifact_files: string[];
};

export type Session = {
  session_id: string;
  scenario_id: string;
  template_id?: string | null;
  custom_artifacts?: Record<string, string>;
  phase: string;
  graph: {
    nodes: Array<{
      id: string;
      type: string;
      title: string;
      description: string;
      owner_role?: string | null;
    }>;
    edges: Array<{ from: string; to: string; label?: string | null }>;
  };
  gaps: Array<{
    id: string;
    title: string;
    description: string;
    severity: string;
    status: string;
    suggested_questions: string[];
    answer?: string | null;
  }>;
  risks: Array<{
    id: string;
    title: string;
    description: string;
    severity: string;
    type: string;
    status?: string;
  }>;
  handover: {
    summary: string;
    sections: Array<{ id: string; title: string; body_md: string }>;
    residual_risk_ids: string[];
  } | null;
  run_logs: Array<{
    agent: string;
    summary: string;
    delta_summary: string;
    model?: string | null;
    error?: string | null;
  }>;
  version: number;
};

export type EvidenceListItem = {
  name: string;
  source: "upload" | "template";
  preview: string;
  size: number;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j.detail ?? detail;
    } catch {
      const text = await res.text();
      if (text) detail = text;
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  return res.json() as Promise<T>;
}

export async function getHealth(): Promise<{
  status: string;
  llm_enabled?: boolean;
  agents_mode?: string;
}> {
  return request("/api/v1/health");
}

export async function listScenarios(): Promise<ScenarioMeta[]> {
  return request("/api/v1/scenarios");
}

export async function fetchArtifact(
  scenarioId: string,
  filename: string,
): Promise<{ name: string; content: string }> {
  return request(`/api/v1/scenarios/${scenarioId}/artifacts/${encodeURIComponent(filename)}`);
}

export async function getSession(sessionId: string): Promise<Session> {
  return request(`/api/v1/sessions/${sessionId}`);
}

export async function deleteSession(sessionId: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/v1/sessions/${sessionId}`, { method: "DELETE" });
}

export type CreateSessionBody = {
  template_id?: string | null;
  custom_artifacts?: { name: string; content: string }[];
};

export async function createSession(body: CreateSessionBody = {}): Promise<Session> {
  return request("/api/v1/sessions", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function listSessionEvidence(sessionId: string): Promise<{
  template_id: string | null;
  files: EvidenceListItem[];
}> {
  return request(`/api/v1/sessions/${sessionId}/evidence`);
}

export async function getSessionEvidenceFile(
  sessionId: string,
  filename: string,
): Promise<{ name: string; content: string }> {
  return request(`/api/v1/sessions/${sessionId}/evidence/${encodeURIComponent(filename)}`);
}

export async function addSessionEvidence(
  sessionId: string,
  files: { name: string; content: string }[],
): Promise<Session> {
  return request(`/api/v1/sessions/${sessionId}/evidence`, {
    method: "POST",
    body: JSON.stringify({ files }),
  });
}

export async function runPipeline(sessionId: string): Promise<Session> {
  return request(`/api/v1/sessions/${sessionId}/run`, { method: "POST" });
}

export async function submitAnswers(
  sessionId: string,
  answers: { gap_id: string; text: string }[],
): Promise<Session> {
  return request(`/api/v1/sessions/${sessionId}/answers`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}