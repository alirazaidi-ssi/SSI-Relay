import type { HandoffMeta } from "./handoff-meta";

export type HandoffRecord = HandoffMeta & {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
};

const INDEX_KEY = "ssi-relay:handoffs";

function normalizeRecord(raw: HandoffRecord & { company?: string }): HandoffRecord {
  const team = raw.team?.trim() || raw.company?.trim() || "";
  const { company, ...rest } = raw;
  void company;
  return { ...rest, team };
}

export function listHandoffs(): HandoffRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(INDEX_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Array<HandoffRecord & { company?: string }>;
    return parsed.map(normalizeRecord);
  } catch {
    return [];
  }
}

export function upsertHandoff(record: HandoffRecord) {
  const all = listHandoffs().filter((h) => h.sessionId !== record.sessionId);
  all.unshift(record);
  localStorage.setItem(INDEX_KEY, JSON.stringify(all.slice(0, 50)));
}

export function getHandoff(sessionId: string): HandoffRecord | null {
  return listHandoffs().find((h) => h.sessionId === sessionId) ?? null;
}

export function touchHandoff(sessionId: string) {
  const item = getHandoff(sessionId);
  if (!item) return;
  upsertHandoff({ ...item, updatedAt: new Date().toISOString() });
}

export function removeHandoff(sessionId: string) {
  if (typeof window === "undefined") return;
  const all = listHandoffs().filter((h) => h.sessionId !== sessionId);
  localStorage.setItem(INDEX_KEY, JSON.stringify(all));
  sessionStorage.removeItem("handoff-meta:" + sessionId);
}