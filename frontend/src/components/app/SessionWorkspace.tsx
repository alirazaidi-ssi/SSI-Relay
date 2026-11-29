"use client";

import { useCallback, useEffect, useState } from "react";
import { getSession, type Session } from "@/lib/api";
import { getHandoff, type HandoffRecord } from "@/lib/handoff-registry";

export function useHandoffSession(sessionId: string) {
  const [handoff, setHandoff] = useState<HandoffRecord | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      setSession(await getSession(sessionId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load session");
      setSession(null);
    }
  }, [sessionId]);

  useEffect(() => {
    setHandoff(getHandoff(sessionId));
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [sessionId, refresh]);

  return { handoff, session, setSession, refresh, loading, error, setHandoff };
}