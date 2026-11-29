import type { Session } from "@/lib/api";
import { Badge, Card } from "./ui";

export function RiskPanel({ session }: { session: Session | null }) {
  const risks = session?.risks ?? [];

  return (
    <Card title="Continuity risks">
      {!risks.length ? (
        <p className="text-sm text-slate-500">Risks appear after the assessor agent runs.</p>
      ) : (
        <ul className="space-y-3">
          {risks.map((r) => (
            <li
              key={r.id}
              className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-slate-900">{r.title}</span>
                <Badge tone={r.severity === "critical" || r.severity === "high" ? "red" : "amber"}>
                  {r.severity}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600">{r.description}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}