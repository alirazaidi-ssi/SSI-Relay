"use client";

import Link from "next/link";
import { useState } from "react";
import { submitAnswers } from "@/lib/api";
import { useHandoffContext } from "@/components/app/HandoffSessionProvider";
import { GapInbox } from "@/components/handoff/GapInbox";

export default function GapsPage() {
  const { sessionId, session, setSession, refresh } = useHandoffContext();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const dirty = session?.gaps.some((g) => {
    const a = answers[g.id]?.trim();
    return a && a !== (g.answer ?? "").trim();
  });

  async function reassess() {
    if (!session) return;
    setBusy(true);
    try {
      const payload = Object.entries(answers)
        .filter(([, t]) => t.trim())
        .map(([gap_id, text]) => ({ gap_id, text }));
      const next = await submitAnswers(sessionId, payload);
      setSession(next);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!session?.gaps.length) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-slate-900">Gap inbox</h1>
        <p className="mt-4 text-slate-600">
          Run analysis first.{" "}
          <Link href={`/app/handoffs/${sessionId}/analysis`} className="text-red-700 underline">
            Go to Analysis
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Gap inbox</h1>
      <p className="mt-2 text-slate-600">Capture authoritative answers; agents will refresh risks and the pack.</p>
      <div className="mt-8">
        <GapInbox
          session={session}
          answers={answers}
          onAnswer={(id, t) => setAnswers((p) => ({ ...p, [id]: t }))}
          onReassess={() => void reassess()}
          busy={busy}
          reassessEnabled={!!dirty}
        />
      </div>
    </div>
  );
}