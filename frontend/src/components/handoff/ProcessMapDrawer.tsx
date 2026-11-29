"use client";

import { useState } from "react";
import type { Session } from "@/lib/api";
import { Card } from "./ui";

export function ProcessMapDrawer({ session }: { session: Session | null }) {
  const [open, setOpen] = useState(false);
  const nodes = session?.graph?.nodes ?? [];

  if (!nodes.length) return null;

  return (
    <Card
      title="Process map"
      action={
        <button
          type="button"
          className="text-xs font-medium text-sky-700 hover:underline"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Collapse" : `Show ${nodes.length} steps`}
        </button>
      }
    >
      {open && (
        <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
          {nodes.map((n) => (
            <li key={n.id} className="flex gap-2 border-b border-slate-50 pb-2 last:border-0">
              <span className="w-14 shrink-0 text-[10px] uppercase text-slate-400">{n.type}</span>
              <NodeLine title={n.title} owner={n.owner_role} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function NodeLine({ title, owner }: { title: string; owner?: string | null }) {
  return (
    <div>
      <p className="font-medium text-slate-800">{title}</p>
      {owner && <p className="text-xs text-slate-500">Owner: {owner}</p>}
    </div>
  );
}