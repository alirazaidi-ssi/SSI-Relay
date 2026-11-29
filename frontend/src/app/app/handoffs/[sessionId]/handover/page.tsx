"use client";

import { useHandoffContext } from "@/components/app/HandoffSessionProvider";
import { HandoverPanel } from "@/components/handoff/HandoverPanel";
import { downloadMarkdown, sessionToMarkdown } from "@/lib/export-handoff";
import Link from "next/link";

export default function HandoverPage() {
  const { sessionId, session, handoff } = useHandoffContext();

  const exportPack = () => {
    if (!session || !handoff) return;
    const md = sessionToMarkdown(session, handoff);
    const slug = handoff.employeeName.toLowerCase().replace(/\s+/g, "-") || "handoff";
    downloadMarkdown(`handoff-${slug}.md`, md);
  };

  const copyPack = async () => {
    if (!session || !handoff) return;
    await navigator.clipboard.writeText(sessionToMarkdown(session, handoff));
  };

  if (!session?.handover) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-slate-900">Handover pack</h1>
        <p className="mt-4 text-slate-600">
          Available after analysis.{" "}
          <Link href={`/app/handoffs/${sessionId}/analysis`} className="text-red-700 underline">
            Run analysis
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900">Handover pack</h1>
      <p className="mt-2 text-slate-600">Deliverable for the successor role — export when ready.</p>
      <div className="mt-8">
        <HandoverPanel session={session} onExport={exportPack} onCopy={() => void copyPack()} />
      </div>
    </div>
  );
}