import type { Session } from "@/lib/api";
import { Button, Card } from "./ui";

export function HandoverPanel({
  session,
  onExport,
  onCopy,
}: {
  session: Session | null;
  onExport: () => void;
  onCopy: () => void;
}) {
  const handover = session?.handover;

  if (!handover) {
    return (
      <Card title="Handover pack">
        <p className="text-sm text-slate-500">Complete an analysis run to generate the pack.</p>
      </Card>
    );
  }

  return (
    <Card
      title="Handover pack"
      action={
        <div className="flex gap-2">
          <Button variant="ghost" className="!py-1.5 !px-2 text-xs" onClick={onCopy}>
            Copy
          </Button>
          <Button variant="secondary" className="!py-1.5 !px-2 text-xs" onClick={onExport}>
            Export .md
          </Button>
        </div>
      }
    >
      <article className="max-h-[32rem] overflow-y-auto pr-1">
        <p className="text-base leading-relaxed text-slate-700">{handover.summary}</p>
        {handover.sections.map((sec) => (
          <section key={sec.id} className="mt-6 border-t border-slate-100 pt-4 first:mt-4">
            <h3 className="text-sm font-semibold text-slate-900">{sec.title}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
              {sec.body_md}
            </p>
          </section>
        ))}
      </article>
      {handover.residual_risk_ids?.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2">
          <p className="text-xs font-medium text-amber-900">Residual risk IDs</p>
          <p className="text-xs text-amber-800">{handover.residual_risk_ids.join(" · ")}</p>
        </div>
      )}
    </Card>
  );
}