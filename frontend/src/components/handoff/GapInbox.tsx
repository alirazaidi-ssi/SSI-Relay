"use client";

import type { Session } from "@/lib/api";
import { Badge, Button, Card } from "./ui";

type Props = {
  session: Session | null;
  answers: Record<string, string>;
  onAnswer: (gapId: string, text: string) => void;
  onReassess: () => void;
  busy: boolean;
  reassessEnabled: boolean;
};

export function GapInbox({ session, answers, onAnswer, onReassess, busy, reassessEnabled }: Props) {
  const gaps = session?.gaps ?? [];
  const openCount = gaps.filter((g) => g.status === "open").length;

  if (!gaps.length) {
    return (
      <Card title="Knowledge gaps">
        <p className="text-sm text-slate-500">
          Run analysis to surface gaps in procedures, ownership, and client-specific knowledge.
        </p>
      </Card>
    );
  }

  const defaultOpen = gaps.find((g) => g.status === "open" && g.severity === "high")?.id ?? gaps[0]?.id;

  return (
    <Card
      title="Gap inbox"
      action={
        openCount > 0 ? (
          <Badge tone="amber">{openCount} open</Badge>
        ) : (
          <Badge tone="green">All captured</Badge>
        )
      }
    >
      <ul className="space-y-3">
        {gaps.map((g) => (
          <li
            key={g.id}
            className={`rounded-xl border p-4 ${
              g.id === defaultOpen ? "border-sky-200 bg-sky-50/30" : "border-slate-100"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-slate-900">{g.title}</p>
              <Badge tone={g.severity === "high" ? "red" : g.severity === "medium" ? "amber" : "neutral"}>
                {g.severity}
              </Badge>
              <Badge tone={g.status === "resolved" ? "green" : g.status === "answered" ? "violet" : "neutral"}>
                {g.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-600">{g.description}</p>
            {g.suggested_questions[0] && (
              <p className="mt-2 text-xs font-medium text-slate-500">{g.suggested_questions[0]}</p>
            )}
            {g.status !== "resolved" && (
              <textarea
                className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                rows={2}
                placeholder="Capture authoritative answer…"
                value={answers[g.id] ?? g.answer ?? ""}
                onChange={(e) => onAnswer(g.id, e.target.value)}
              />
            )}
            {g.answer && g.status === "resolved" && (
              <p className="mt-2 text-sm text-emerald-900 bg-emerald-50 rounded-lg px-3 py-2">{g.answer}</p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={onReassess} disabled={busy || !reassessEnabled}>
          Update handoff from answers
        </Button>
        <p className="text-xs text-slate-500 self-center">Re-runs gap, risk, and pack agents.</p>
      </div>
    </Card>
  );
}