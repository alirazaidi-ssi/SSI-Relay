"use client";

import Link from "next/link";
import { useHandoffContext } from "@/components/app/HandoffSessionProvider";
import { listSessionEvidence } from "@/lib/api";
import { useEffect, useState } from "react";

export default function HandoffOverviewPage() {
  const { sessionId, session, handoff } = useHandoffContext();
  const [fileCount, setFileCount] = useState<number | null>(null);

  useEffect(() => {
    listSessionEvidence(sessionId)
      .then((e) => setFileCount(e.files.length))
      .catch(() => setFileCount(0));
  }, [sessionId]);

  const hasRun = (session?.run_logs.length ?? 0) > 0;
  const openGaps = session?.gaps.filter((g) => g.status === "open").length ?? 0;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Overview</h1>
      <p className="mt-2 text-slate-600">
        Coordinate exit knowledge capture for {handoff?.employeeName ?? "this handoff"} in four
        stages — evidence, analysis, gaps, and handover pack.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <StatusCard
          title="Evidence"
          value={fileCount === null ? "…" : `${fileCount} files`}
          href={`/app/handoffs/${sessionId}/evidence`}
          hint="Upload or review source documents"
        />
        <StatusCard
          title="Analysis"
          value={hasRun ? "Complete" : "Not started"}
          href={`/app/handoffs/${sessionId}/analysis`}
          hint="Run multi-agent pipeline"
        />
        <StatusCard
          title="Gaps"
          value={hasRun ? `${openGaps} open` : "—"}
          href={`/app/handoffs/${sessionId}/gaps`}
          hint="Capture missing knowledge"
        />
        <StatusCard
          title="Handover pack"
          value={session?.handover ? "Ready" : "Pending"}
          href={`/app/handoffs/${sessionId}/handover`}
          hint="Export and review"
        />
      </div>

      {!hasRun && (
        <div className="mt-8 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
          Next: confirm evidence on{" "}
          <Link href={`/app/handoffs/${sessionId}/evidence`} className="font-medium underline">
            Evidence
          </Link>
          , then run analysis.
        </div>
      )}
    </div>
  );
}

function StatusCard({
  title,
  value,
  href,
  hint,
}: {
  title: string;
  value: string;
  href: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{hint}</p>
    </Link>
  );
}