export type HandoffMeta = {
  employeeName: string;
  role: string;
  lastDay: string;
  team: string;
  scenarioId: string;
};

const STORAGE_PREFIX = "handoff-meta:";

/** Default sample for Ahmad Ali (team is one field among many employees). */
export const HAMZA_SAMPLE_TEMPLATE: HandoffMeta = {
  employeeName: "Hamza Shafique",
  role: "Senior Software Engineer",
  lastDay: "2026-12-22",
  team: "Flywheel",
  scenarioId: "ssi_hamza_shafique",
};

export const SSI_SAMPLE_TEMPLATE: HandoffMeta = {
  employeeName: "Ahmad Ali",
  role: "Principal Engineer",
  lastDay: "2026-12-18",
  team: "CoE AI/ML",
  scenarioId: "ssi_ahmad_ali",
};

/** @deprecated use SSI_SAMPLE_TEMPLATE */
export const JORDAN_TEMPLATE = SSI_SAMPLE_TEMPLATE;

export function saveHandoffMeta(sessionId: string, meta: HandoffMeta) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_PREFIX + sessionId, JSON.stringify(meta));
}

export function loadHandoffMeta(sessionId: string): HandoffMeta | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(STORAGE_PREFIX + sessionId);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as HandoffMeta;
  } catch {
    return null;
  }
}