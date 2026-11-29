"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSession } from "@/lib/api";
import type { HandoffMeta } from "@/lib/handoff-meta";
import { upsertHandoff, type HandoffRecord } from "@/lib/handoff-registry";
import { EvidenceUploader, type LocalEvidenceFile } from "@/components/app/EvidenceUploader";

const STEPS = ["Details", "Evidence", "Review"];

export default function NewHandoffPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [meta, setMeta] = useState<HandoffMeta>({
    employeeName: "",
    role: "",
    lastDay: "",
    team: "",
    scenarioId: "custom",
  });
  const [useTemplate, setUseTemplate] = useState(false);
  const [files, setFiles] = useState<LocalEvidenceFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    if (!meta.employeeName.trim() || !meta.role.trim()) {
      setError("Employee name and role are required.");
      return;
    }
    if (!useTemplate && files.length === 0) {
      setError("Add at least one evidence file, or enable the sample template.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await createSession({
        template_id: useTemplate ? "ssi_ahmad_ali" : null,
        custom_artifacts: files.map((f) => ({ name: f.name, content: f.content })),
      });
      const record: HandoffRecord = {
        ...meta,
        scenarioId: useTemplate ? "ssi_ahmad_ali" : "custom",
        sessionId: session.session_id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      upsertHandoff(record);
      router.push(`/app/handoffs/${session.session_id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-6 py-4">
          <Link href="/app" className="text-sm text-slate-500 hover:text-slate-800">
            ← Workspace
          </Link>
          <h1 className="text-sm font-semibold text-slate-900">New handoff</h1>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-8">
        <ol className="mb-8 flex gap-2">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`flex-1 rounded-lg px-3 py-2 text-center text-xs font-medium ${
                i === step ? "bg-red-700 text-white" : i < step ? "bg-neutral-200 text-neutral-800" : "bg-white text-neutral-400 border border-neutral-200"
              }`}
            >
              {label}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Who is leaving?</h2>
            <Field label="Employee name" value={meta.employeeName} onChange={(v) => setMeta({ ...meta, employeeName: v })} />
            <Field label="Role title" value={meta.role} onChange={(v) => setMeta({ ...meta, role: v })} />
            <Field label="Team" value={meta.team} onChange={(v) => setMeta({ ...meta, team: v })} />
            <Field label="Last day" type="date" value={meta.lastDay} onChange={(v) => setMeta({ ...meta, lastDay: v })} />
            <div className="flex justify-end pt-2">
              <button
                type="button"
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
                onClick={() => setStep(1)}
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={useTemplate}
                  onChange={(e) => setUseTemplate(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  <span className="font-medium text-slate-900">Include sample template</span>
                  <span className="block text-slate-500">
                    Adds the Ahmad Ali demo bundle. You can still upload your own files.
                  </span>
                </span>
              </label>
            </div>
            <EvidenceUploader files={files} onChange={setFiles} />
            <div className="flex justify-between">
              <button type="button" className="text-sm text-slate-600" onClick={() => setStep(0)}>
                Back
              </button>
              <button
                type="button"
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
                onClick={() => setStep(2)}
              >
                Review
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Review</h2>
            <dl className="text-sm space-y-2 text-slate-600">
              <div>
                <dt className="text-slate-400">Employee</dt>
                <dd className="text-slate-900">{meta.employeeName}</dd>
              </div>
              {meta.team ? (
                <div>
                  <dt className="text-slate-400">Team</dt>
                  <dd className="text-slate-900">{meta.team}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-slate-400">Evidence</dt>
                <dd className="text-slate-900">
                  {files.length} upload(s){useTemplate ? " + sample template" : ""}
                </dd>
              </div>
            </dl>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <div className="flex justify-between pt-2">
              <button type="button" className="text-sm text-slate-600" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                type="button"
                disabled={busy}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
                onClick={() => void create()}
              >
                Create handoff workspace
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <input
        type={type}
        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}