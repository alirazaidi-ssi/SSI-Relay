"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  getHealth,
  getSession,
  runPipeline,
  submitAnswers,
  type Session,
} from "@/lib/api";
import { downloadMarkdown, sessionToMarkdown } from "@/lib/export-handoff";
import {
  type HandoffMeta,
  JORDAN_TEMPLATE,
  loadHandoffMeta,
  saveHandoffMeta,
} from "@/lib/handoff-meta";
import { AgentRunway } from "./AgentRunway";
import { CompletenessMeter } from "./CompletenessMeter";
import { EmployeeCard } from "./EmployeeCard";
import { EvidencePanel } from "./EvidencePanel";
import { GapInbox } from "./GapInbox";
import { HandoverPanel } from "./HandoverPanel";
import { ProcessMapDrawer } from "./ProcessMapDrawer";
import { RiskPanel } from "./RiskPanel";
import { WhatChangedBanner } from "./WhatChangedBanner";
import { Badge, Button } from "./ui";

type Props = {
  sessionId: string;
  quick?: boolean;
};

export function HandoffWorkspace({ sessionId, quick }: Props) {
  const [meta, setMeta] = useState<HandoffMeta | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiOk, setApiOk] = useState<boolean | null>(null);
  const [agentsMode, setAgentsMode] = useState<string | null>(null);
  const [evidenceFocus, setEvidenceFocus] = useState<string | null>(
    quick ? "artifact_04_v2_deploy_notes.md" : null,
  );
  const [changeItems, setChangeItems] = useState<string[]>([]);
  const prevSessionRef = useRef<Session | null>(null);

  useEffect(() => {
    const stored = loadHandoffMeta(sessionId) ?? {
      ...JORDAN_TEMPLATE,
    };
    setMeta(stored);
    saveHandoffMeta(sessionId, stored);
  }, [sessionId]);

  useEffect(() => {
    getHealth()
      .then((h) => {
        setApiOk(true);
        setAgentsMode(h.agents_mode ?? null);
      })
      .catch(() => setApiOk(false));

    getSession(sessionId)
      .then(setSession)
      .catch(() => setError("Session not found. The API may have restarted—start a new handoff."));
  }, [sessionId]);

  const dirtyAnswers = useMemo(() => {
    if (!session) return false;
    return session.gaps.some((g) => {
      const a = answers[g.id]?.trim();
      return a && a !== (g.answer ?? "").trim();
    });
  }, [session, answers]);

  const computeChanges = useCallback((prev: Session | null, next: Session) => {
    if (!prev) return [];
    const items: string[] = [];
    if (next.version > prev.version) items.push(`Pack v${next.version}`);

    const prevById = Object.fromEntries(prev.gaps.map((g) => [g.id, g.status]));
    for (const g of next.gaps) {
      if (prevById[g.id] !== g.status && (g.status === "resolved" || g.status === "answered")) {
        items.push(`Gap: ${g.title.slice(0, 40)}… → ${g.status}`);
      }
    }

    const prevRisk = prev.risks.find((r) => r.id === "risk_spof_jordan");
    const nextRisk = next.risks.find((r) => r.id === "risk_spof_jordan");
    if (prevRisk && nextRisk && prevRisk.severity !== nextRisk.severity) {
      items.push(`SPOF risk: ${prevRisk.severity} → ${nextRisk.severity}`);
    }

    return items.slice(0, 6);
  }, []);

  const runAnalysis = useCallback(async () => {
    setError(null);
    setBusy(true);
    setRunning(true);
    setChangeItems([]);
    try {
      const next = await runPipeline(sessionId);
      prevSessionRef.current = session;
      setSession(next);
      setChangeItems(computeChanges(prevSessionRef.current, next));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setBusy(false);
      setRunning(false);
    }
  }, [sessionId, session, computeChanges]);

  const reassess = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const payload = Object.entries(answers)
        .filter(([, text]) => text.trim())
        .map(([gap_id, text]) => ({ gap_id, text }));
      if (!payload.length) return;

      prevSessionRef.current = session;
      const next = await submitAnswers(sessionId, payload);
      setSession(next);
      setChangeItems(computeChanges(prevSessionRef.current, next));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reassess failed");
    } finally {
      setBusy(false);
    }
  }, [sessionId, session, answers, computeChanges]);

  const exportPack = useCallback(() => {
    if (!session || !meta) return;
    const md = sessionToMarkdown(session, meta);
    const slug = meta.employeeName.toLowerCase().replace(/\s+/g, "-");
    downloadMarkdown(`handoff-${slug}.md`, md);
  }, [session, meta]);

  const copyPack = useCallback(async () => {
    if (!session || !meta) return;
    const md = sessionToMarkdown(session, meta);
    await navigator.clipboard.writeText(md);
  }, [session, meta]);

  const autoRan = useRef(false);
  useEffect(() => {
    if (
      quick &&
      session &&
      session.run_logs.length === 0 &&
      !busy &&
      !autoRan.current
    ) {
      autoRan.current = true;
      void runAnalysis();
    }
  }, [quick, session, busy, runAnalysis]);

  if (!meta) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading workspace…
      </div>
    );
  }

  const hasRun = (session?.run_logs.length ?? 0) > 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/80">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-semibold text-slate-900">
              Handoff Agent
            </Link>
            <Badge tone="violet">Exit knowledge capture</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${apiOk ? "bg-emerald-500" : apiOk === false ? "bg-red-500" : "bg-slate-300"}`}
              title="API status"
            />
            {agentsMode && (
              <span className="text-xs text-slate-500">Agents: {agentsMode}</span>
            )}
            <Button variant="secondary" className="!py-2" onClick={exportPack} disabled={!hasRun}>
              Export
            </Button>
            <Button onClick={runAnalysis} disabled={busy}>
              {hasRun ? "Re-analyze" : "Run analysis"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {quick && (
          <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
            <strong>Quick handoff</strong> — evidence highlights the v2 deploy contradiction. After
            analysis, answer at least one gap, then update handoff.
          </p>
        )}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmployeeCard meta={meta} />
          <div className="mt-5 border-t border-slate-100 pt-4">
            <CompletenessMeter session={session} />
          </div>
        </div>

        {changeItems.length > 0 && (
          <div className="mb-4">
            <WhatChangedBanner items={changeItems} />
          </div>
        )}

        {error && (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <p className="mb-4 text-xs text-slate-500">
          Sessions live in API memory — export before restarting the backend. Browser stores employee
          context only.
        </p>

        <div className="mb-6">
          <CardShell title="Agent runway">
            <AgentRunway session={session} running={running || busy} />
          </CardShell>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <EvidencePanel
              scenarioId={meta.scenarioId}
              highlightFile={evidenceFocus}
              onHighlightConsumed={() => setEvidenceFocus(null)}
            />
            <ProcessMapDrawer session={session} />
            <RiskPanel session={session} />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <GapInbox
              session={session}
              answers={answers}
              onAnswer={(id, text) => setAnswers((prev) => ({ ...prev, [id]: text }))}
              onReassess={reassess}
              busy={busy}
              reassessEnabled={dirtyAnswers}
            />
            <Button
              variant="ghost"
              className="text-xs"
              onClick={() => setEvidenceFocus("artifact_04_v2_deploy_notes.md")}
            >
              View contradictory deploy evidence →
            </Button>
          </div>

          <div className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start">
            <HandoverPanel session={session} onExport={exportPack} onCopy={copyPack} />
          </div>
        </div>
      </main>
    </div>
  );
}

function CardShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-100 px-5 py-3">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}