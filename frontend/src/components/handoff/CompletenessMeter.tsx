import type { Session } from "@/lib/api";

export function CompletenessMeter({ session }: { session: Session | null }) {
  if (!session) return null;

  const totalGaps = session.gaps.length;
  const resolved = session.gaps.filter((g) => g.status === "resolved").length;
  const answered = session.gaps.filter((g) => g.status === "answered" || g.status === "resolved").length;
  const openCritical = session.risks.filter(
    (r) => r.severity === "critical" || r.severity === "high",
  ).length;
  const gapPct = totalGaps ? Math.round((resolved / totalGaps) * 100) : 0;

  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <div className="min-w-[140px]">
        <ProgressBar label="Gaps resolved" value={`${resolved}/${totalGaps}`} pct={gapPct} />
      </div>
      <Stat label="Answered" value={String(answered)} />
      <Stat label="Open high/critical risks" value={String(openCritical)} tone={openCritical ? "warn" : "ok"} />
      <Stat label="Pack version" value={`v${session.version}`} />
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "ok",
}: {
  label: string;
  value: string;
  tone?: "ok" | "warn";
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`font-semibold ${tone === "warn" ? "text-amber-700" : "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}

function ProgressBar({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <>
      <div className="flex justify-between text-xs text-slate-500">
        <span>{label}</span>
        <span className="font-medium text-slate-700">{value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </>
  );
}