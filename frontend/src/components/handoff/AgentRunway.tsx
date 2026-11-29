import type { Session } from "@/lib/api";
import { Badge } from "./ui";

const AGENTS = [
  { key: "cartographer", label: "Workstream mapper", desc: "Rebuilds how work gets done" },
  { key: "gap_hunter", label: "Gap analyst", desc: "Finds missing knowledge" },
  { key: "resilience_auditor", label: "Risk assessor", desc: "Checks continuity" },
  { key: "handover_author", label: "Pack composer", desc: "Writes handover doc" },
] as const;

export function AgentRunway({
  session,
  running,
}: {
  session: Session | null;
  running: boolean;
}) {
  const logs = session?.run_logs ?? [];
  const byAgent = new Map(logs.map((l) => [l.agent, l]));

  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {AGENTS.map((agent, index) => {
        const log = byAgent.get(agent.key);
        const status = running && !log ? "running" : log?.error ? "warn" : log ? "done" : "idle";

        return (
          <li
            key={agent.key}
            className={`relative rounded-xl border px-4 py-3 ${status === "done" ? "border-emerald-200 bg-emerald-50/40" : status === "running" ? "border-sky-200 bg-sky-50/50" : status === "warn" ? "border-amber-200 bg-amber-50/40" : "border-slate-100 bg-slate-50/50"}`}
          >
            <StepStatus status={status} index={index + 1} />
            <p className="mt-1 text-sm font-medium text-slate-900">{agent.label}</p>
            <p className="text-xs text-slate-500">{agent.desc}</p>
            {log && (
              <p className="mt-2 text-xs text-slate-600 line-clamp-2">
                {log.summary}
                {log.delta_summary ? ` · ${log.delta_summary}` : ""}
              </p>
            )}
            {log?.error && <p className="mt-1 text-xs text-amber-800">Fallback used</p>}
          </li>
        );
      })}
    </ol>
  );
}

function StepStatus({
  status,
  index,
}: {
  status: "idle" | "running" | "done" | "warn";
  index: number;
}) {
  const label =
    status === "done" ? "Complete" : status === "running" ? "Running…" : status === "warn" ? "Partial" : "Waiting";

  const tone = status === "done" ? "green" : status === "running" ? "brand" : status === "warn" ? "amber" : "neutral";

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-slate-400">Step {index}</span>
      <Badge tone={tone}>{label}</Badge>
    </div>
  );
}