"use client";

import Link from "next/link";
import { useState } from "react";
import { runPipeline } from "@/lib/api";
import { useHandoffContext } from "@/components/app/HandoffSessionProvider";
import { AgentRunway } from "@/components/handoff/AgentRunway";

export default function AnalysisPage() {
  const { sessionId, session, setSession, refresh } = useHandoffContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const next = await runPipeline(sessionId);
      setSession(next);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  const hasRun = (session?.run_logs.length ?? 0) > 0;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900">Analysis</h1>
      <p className="mt-2 text-slate-600">
        Four agents read your evidence and produce a process map, gaps, risks, and an initial handover
        pack.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void run()}
          className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
        >
          {hasRun ? "Re-run analysis" : "Run analysis"}
        </button>
        {hasRun && (
          <Link href={`/app/handoffs/${sessionId}/gaps`} className="text-sm font-medium text-red-700 hover:underline">
            Continue to gaps →
          </Link>
        )}
      </div>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <div className="mt-8">
        <AgentRunway session={session} running={busy} />
      </div>
    </div>
  );
}