"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type GuestSessionContextValue = {
  sessionId: string | null;
  credits: number;
  loading: boolean;
  error: string | null;
  setCredits: (credits: number) => void;
  refresh: () => Promise<void>;
};

const GuestSessionContext = createContext<GuestSessionContextValue | null>(null);
const STORAGE_KEY = "vocalis_guest_session";

export function GuestSessionProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialize = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const response = await fetch("/api/session/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: stored }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message || "Could not start a guest session.");
      window.localStorage.setItem(STORAGE_KEY, data.sessionId);
      setSessionId(data.sessionId);
      setCredits(data.creditBalance);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start a guest session.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const refresh = useCallback(async () => {
    if (!sessionId) return;
    const response = await fetch(`/api/session/${encodeURIComponent(sessionId)}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || "Could not refresh credits.");
    setCredits(data.creditBalance);
  }, [sessionId]);

  const value = useMemo(
    () => ({ sessionId, credits, loading, error, setCredits, refresh }),
    [sessionId, credits, loading, error, refresh],
  );

  return <GuestSessionContext.Provider value={value}>{children}</GuestSessionContext.Provider>;
}

export function useGuestSession() {
  const value = useContext(GuestSessionContext);
  if (!value) throw new Error("useGuestSession must be used inside GuestSessionProvider");
  return value;
}
