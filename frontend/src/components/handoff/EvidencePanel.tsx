"use client";

import { useEffect, useState } from "react";
import { fetchArtifact } from "@/lib/api";
import { Card } from "./ui";

const ARTIFACTS = [
  { file: "org_context.md", tag: "Context" },
  { file: "artifact_01_slack_thread.md", tag: "Informal" },
  { file: "artifact_02_partial_runbook.md", tag: "Runbook" },
  { file: "artifact_03_email_meridian.md", tag: "Client" },
  { file: "artifact_04_v2_deploy_notes.md", tag: "Contradiction" },
  { file: "artifact_05_incident_retro_snippet.md", tag: "Incident" },
];

export function EvidencePanel({
  scenarioId,
  highlightFile,
  onHighlightConsumed,
}: {
  scenarioId: string;
  highlightFile?: string | null;
  onHighlightConsumed?: () => void;
}) {
  const [active, setActive] = useState(ARTIFACTS[3].file);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (highlightFile) {
      setActive(highlightFile);
      onHighlightConsumed?.();
    }
  }, [highlightFile, onHighlightConsumed]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchArtifact(scenarioId, active)
      .then((a) => {
        if (!cancelled) setBody(a.content);
      })
      .catch(() => {
        if (!cancelled) setBody("Could not load artifact.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [scenarioId, active]);

  const meta = ARTIFACTS.find((a) => a.file === active);

  return (
    <Card title="Evidence locker" className="h-full">
      <div className="flex gap-2 overflow-x-auto pb-3">
        {ARTIFACTS.map((a) => (
          <button
            key={a.file}
            type="button"
            onClick={() => setActive(a.file)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              active === a.file
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {a.tag}
          </button>
        ))}
      </div>
      <p className="mb-2 text-xs text-slate-500">{meta?.file}</p>
      <div
        className={`max-h-72 overflow-y-auto rounded-lg border border-slate-100 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 ${loading ? "opacity-60" : ""}`}
      >
        <pre className="whitespace-pre-wrap font-mono">{body}</pre>
      </div>
    </Card>
  );
}