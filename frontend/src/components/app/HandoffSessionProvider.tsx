"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useHandoffSession } from "./SessionWorkspace";
import type { Session } from "@/lib/api";
import type { HandoffRecord } from "@/lib/handoff-registry";

type Ctx = {
  sessionId: string;
  handoff: HandoffRecord | null;
  session: Session | null;
  setSession: (s: Session | null) => void;
  refresh: () => Promise<void>;
  loading: boolean;
  error: string | null;
};

const HandoffSessionContext = createContext<Ctx | null>(null);

export function HandoffSessionProvider({
  sessionId,
  children,
}: {
  sessionId: string;
  children: ReactNode;
}) {
  const value = useHandoffSession(sessionId);
  return (
    <HandoffSessionContext.Provider value={{ sessionId, ...value }}>
      {children}
    </HandoffSessionContext.Provider>
  );
}

export function useHandoffContext() {
  const ctx = useContext(HandoffSessionContext);
  if (!ctx) throw new Error("useHandoffContext must be used within HandoffSessionProvider");
  return ctx;
}