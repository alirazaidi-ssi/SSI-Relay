"use client";

import { useEffect, useState } from "react";
import { addSessionEvidence, getSessionEvidenceFile, listSessionEvidence, type EvidenceListItem } from "@/lib/api";
import { useHandoffContext } from "@/components/app/HandoffSessionProvider";
import { EvidenceUploader, type LocalEvidenceFile } from "@/components/app/EvidenceUploader";

export default function EvidencePage() {
  const { sessionId, refresh } = useHandoffContext();
  const [files, setFiles] = useState<EvidenceListItem[]>([]);
  const [pending, setPending] = useState<LocalEvidenceFile[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    listSessionEvidence(sessionId).then((e) => {
      setFiles(e.files);
      if (e.files[0] && !selected) setSelected(e.files[0].name);
    });
  };

  useEffect(() => {
    load();
  }, [sessionId]);

  useEffect(() => {
    if (!selected) return;
    getSessionEvidenceFile(sessionId, selected)
      .then((f) => setContent(f.content))
      .catch(() => setContent(""));
  }, [sessionId, selected]);

  async function uploadPending() {
    if (!pending.length) return;
    setBusy(true);
    setMsg(null);
    try {
      await addSessionEvidence(
        sessionId,
        pending.map((f) => ({ name: f.name, content: f.content })),
      );
      setPending([]);
      load();
      await refresh();
      setMsg("Files saved to this handoff.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900">Evidence</h1>
      <p className="mt-2 text-slate-600">
        Source material for agents — your uploads plus any template files attached at creation.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">On this handoff</h2>
          <ul className="mt-3 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {files.length === 0 ? (
              <li className="px-4 py-6 text-sm text-slate-500">No files yet.</li>
            ) : (
              files.map((f) => (
                <li key={f.name}>
                  <button
                    type="button"
                    onClick={() => setSelected(f.name)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-slate-50 ${
                      selected === f.name ? "bg-red-50" : ""
                    }`}
                  >
                    <span className="font-medium text-slate-800">{f.name}</span>
                    <span className="text-xs text-slate-400">{f.source}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs text-slate-100 max-h-80 overflow-y-auto">
          <pre className="whitespace-pre-wrap font-mono">{content || "Select a file to preview."}</pre>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-sm font-semibold text-slate-900">Add evidence</h2>
        <EvidenceUploader files={pending} onChange={setPending} />
        <button
          type="button"
          disabled={busy || pending.length === 0}
          onClick={() => void uploadPending()}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
        >
          Save uploads to handoff
        </button>
        {msg && <p className="mt-2 text-sm text-slate-600">{msg}</p>}
      </section>
    </div>
  );
}