"use client";

import { useCallback, useState } from "react";

export type LocalEvidenceFile = { name: string; content: string; size: number };

const ACCEPT = ".md,.txt,.markdown";

export function EvidenceUploader({
  files,
  onChange,
}: {
  files: LocalEvidenceFile[];
  onChange: (files: LocalEvidenceFile[]) => void;
}) {
  const [drag, setDrag] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("notes.md");
  const [pasteBody, setPasteBody] = useState("");

  const ingest = useCallback(
    async (fileList: FileList | File[]) => {
      const next = [...files];
      for (const file of Array.from(fileList)) {
        const name = file.name.toLowerCase().endsWith(".md") || file.name.endsWith(".txt") ? file.name : `${file.name}.md`;
        const content = await file.text();
        if (content.length > 100_000) continue;
        next.push({ name, content, size: content.length });
      }
      onChange(next);
    },
    [files, onChange],
  );

  const addPaste = () => {
    if (!pasteBody.trim()) return;
    const name = pasteTitle.trim() || "notes.md";
    onChange([...files, { name, content: pasteBody, size: pasteBody.length }]);
    setPasteBody("");
  };

  return (
    <div className="space-y-6">
      <ul className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {files.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-slate-500">
            No files yet. Upload markdown/text or paste content below.
          </li>
        ) : (
          files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3">
              <FileRow name={f.name} size={f.size} />
              <button
                type="button"
                className="text-xs text-red-600 hover:underline"
                onClick={() => onChange(files.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </li>
          ))
        )}
      </ul>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void ingest(e.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
          drag ? "border-sky-400 bg-sky-50" : "border-slate-200 bg-slate-50"
        }`}
      >
        <p className="text-sm font-medium text-slate-800">Drop files here</p>
        <p className="mt-1 text-xs text-slate-500">Markdown or plain text · max 100KB per file</p>
        <label className="mt-4 inline-flex cursor-pointer rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800">
          Browse files
          <input
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            onChange={(e) => e.target.files && void ingest(e.target.files)}
          />
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-900">Paste a note</p>
        <input
          className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          placeholder="Filename (e.g. exit-notes.md)"
          value={pasteTitle}
          onChange={(e) => setPasteTitle(e.target.value)}
        />
        <textarea
          className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          rows={5}
          placeholder="Paste synthetic or redacted notes…"
          value={pasteBody}
          onChange={(e) => setPasteBody(e.target.value)}
        />
        <button
          type="button"
          className="mt-2 text-sm font-medium text-sky-700 hover:underline"
          onClick={addPaste}
        >
          Add to evidence
        </button>
      </div>

      <p className="text-xs text-amber-800 bg-amber-50 rounded-lg px-3 py-2 border border-amber-100">
        Public demo: use fictional or redacted content only. Do not upload real employee or client data.
      </p>
    </div>
  );
}

function FileRow({ name, size }: { name: string; size: number }) {
  return (
    <p className="min-w-0 flex-1 text-sm text-slate-800 truncate">
      <span className="font-medium">{name}</span>
      <span className="text-slate-400"> · {(size / 1024).toFixed(1)} KB</span>
    </p>
  );
}