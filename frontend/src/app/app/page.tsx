"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  listHandoffs,
  removeHandoff,
  type HandoffRecord,
  upsertHandoff,
} from "@/lib/handoff-registry";
import { createSession, deleteSession } from "@/lib/api";
import { HAMZA_SAMPLE_TEMPLATE, SSI_SAMPLE_TEMPLATE } from "@/lib/handoff-meta";
import { useRouter } from "next/navigation";
import { SsiLogo } from "@/components/brand/SsiLogo";
import { BRAND } from "@/lib/brand";

export default function AppDashboard() {
  const [handoffs, setHandoffs] = useState<HandoffRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setHandoffs(listHandoffs());
  }, []);

  async function deleteHandoff(sessionId: string) {
    if (!window.confirm("Delete this handoff workspace? It will be removed from your list.")) return;
    try {
      await deleteSession(sessionId);
    } catch {
      /* API session may already be gone */
    }
    removeHandoff(sessionId);
    setHandoffs(listHandoffs());
  }

  async function loadSample(templateId: "ssi_ahmad_ali" | "ssi_hamza_shafique") {
    setBusy(true);
    try {
      const session = await createSession({ template_id: templateId });
      const meta = templateId === "ssi_hamza_shafique" ? HAMZA_SAMPLE_TEMPLATE : SSI_SAMPLE_TEMPLATE;
      const record: HandoffRecord = {
        ...meta,
        sessionId: session.session_id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      upsertHandoff(record);
      router.push(`/app/handoffs/${session.session_id}/evidence`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="border-b border-neutral-800 bg-neutral-950">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <SsiLogo href="/" />
          <Link
            href="/app/handoffs/new"
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
          >
            New handoff
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-2xl font-semibold text-neutral-900">{BRAND.name} workspace</h1>
        <p className="mt-1 text-sm text-neutral-600">Track employee exit handoffs</p>

        <section className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-neutral-900">Your handoffs</h2>
          {handoffs.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-600">No handoffs yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100">
              {handoffs.map((h) => (
                <li key={h.sessionId} className="flex items-center justify-between gap-4 py-3">
                  <HandoffListItem
                    name={h.employeeName}
                    role={h.role}
                    team={h.team}
                    updated={h.updatedAt}
                  />
                  <div className="flex shrink-0 items-center gap-3">
                    <Link
                      href={`/app/handoffs/${h.sessionId}`}
                      className="text-sm font-medium text-red-700 hover:underline"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteHandoff(h.sessionId)}
                      className="text-sm text-neutral-500 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/app/handoffs/new"
            className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm hover:border-red-200"
          >
            <h3 className="font-semibold text-neutral-900">Create handoff</h3>
            <p className="mt-1 text-sm text-neutral-600">Your evidence files and employee details.</p>
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadSample("ssi_ahmad_ali")}
            className="rounded-2xl border border-neutral-200 bg-white p-6 text-left shadow-sm hover:border-red-200 disabled:opacity-50"
          >
            <h3 className="font-semibold text-neutral-900">Sample: Ahmad Ali</h3>
            <p className="mt-1 text-sm text-neutral-600">CoE AI/ML platform handoff (synthetic bundle).</p>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadSample("ssi_hamza_shafique")}
            className="rounded-2xl border border-neutral-200 bg-white p-6 text-left shadow-sm hover:border-red-200 disabled:opacity-50"
          >
            <h3 className="font-semibold text-neutral-900">Sample: Hamza Shafique</h3>
            <p className="mt-1 text-sm text-neutral-600">Flywheel ETL handoff — Slack, email, Teams, and more.</p>
          </button>
        </section>
      </main>
    </div>
  );
}

function HandoffListItem({
  name,
  role,
  team,
  updated,
}: {
  name: string;
  role: string;
  team: string;
  updated: string;
}) {
  return (
    <div>
      <p className="font-medium text-neutral-900">{name}</p>
      <p className="text-xs text-neutral-500">
        {role}
        {team ? ` · ${team}` : ""} · {new Date(updated).toLocaleDateString()}
      </p>
    </div>
  );
}