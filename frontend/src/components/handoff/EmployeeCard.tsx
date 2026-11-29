import type { HandoffMeta } from "@/lib/handoff-meta";
import { Badge } from "./ui";

export function EmployeeCard({ meta }: { meta: HandoffMeta }) {
  const initials = meta.employeeName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-red-800 text-lg font-semibold text-white shadow-md ring-1 ring-red-900/30">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
            {meta.employeeName}
          </h1>
          <Badge tone="amber">Synthetic / redacted demo</Badge>
        </div>
        <p className="mt-0.5 text-sm text-neutral-600">{meta.role}</p>
        <p className="mt-1 text-sm text-neutral-500">
          {meta.team ? `${meta.team} · ` : ""}Last day {meta.lastDay}
        </p>
      </div>
    </div>
  );
}