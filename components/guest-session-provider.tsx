"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { authenticatedFetch } from "@/lib/authenticated-fetch";
import { auth } from "@/lib/firebase";

type GuestSessionContextValue = {
  sessionId: string | null;
  credits: number;
  loading: boolean;
  error: string | null;
  setCredits: (credits: number) => void;
  refresh: () => Promise<void>;
};

const GuestSessionContext = createContext<GuestSessionContextValue | null>(null);

export function GuestSessionProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.uid ?? null;
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ownerUid, setOwnerUid] = useState<string | null>(null);
  const generation = useRef(0);

  const initialize = useCallback(async () => {
    if (authLoading) return;
    const requestGeneration = ++generation.current;
    setLoading(true);
    setError(null);
    setSessionId(null);
    setCredits(0);
    setOwnerUid(uid);
    if (!uid) {
      setLoading(false);
      return;
    }
    try {
      const response = await authenticatedFetch("/api/session/init", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message || "Could not start a guest session.");
      if (requestGeneration !== generation.current || auth?.currentUser?.uid !== uid) return;
      setSessionId(data.sessionId);
      setCredits(data.creditBalance);
    } catch (caught) {
      if (requestGeneration !== generation.current) return;
      setError(caught instanceof Error ? caught.message : "Could not start a guest session.");
    } finally {
      if (requestGeneration === generation.current) setLoading(false);
    }
  }, [authLoading, uid]);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (authLoading || uid) return;
    try { window.localStorage.removeItem("vocalis_guest_session"); } catch { /* storage may be disabled */ }
    setSessionId(null);
    setCredits(0);
  }, [authLoading, uid]);

  const refresh = useCallback(async () => {
    if (!sessionId) return;
    const response = await authenticatedFetch(`/api/session/${encodeURIComponent(sessionId)}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || "Could not refresh credits.");
    if (auth?.currentUser?.uid === uid) setCredits(data.creditBalance);
  }, [sessionId, uid]);

  const setCreditsForOwner = useCallback((nextCredits: number) => {
    if (uid && auth?.currentUser?.uid === uid) setCredits(nextCredits);
  }, [uid]);

  const value = useMemo(
    () => {
      const matchesUser = Boolean(uid && ownerUid === uid);
      return {
        sessionId: matchesUser ? sessionId : null,
        credits: matchesUser ? credits : 0,
        loading: authLoading || loading || (Boolean(uid) && !matchesUser),
        error: matchesUser ? error : null,
        setCredits: setCreditsForOwner,
        refresh,
      };
    },
    [sessionId, credits, loading, error, refresh, setCreditsForOwner, authLoading, uid, ownerUid],
  );

  return <GuestSessionContext.Provider value={value}>{children}</GuestSessionContext.Provider>;
}

export function useGuestSession() {
  const value = useContext(GuestSessionContext);
  if (!value) throw new Error("useGuestSession must be used inside GuestSessionProvider");
  return value;
}
