"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { browserLocalPersistence, onAuthStateChanged, setPersistence, signOut, type User } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { logout as logoutUser, signInWithGoogle as signIn } from "@/services/authService";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const LAST_ACTIVITY_KEY = "indic_dub_last_activity";

function getLastActivity(): number | null {
  try {
    const stored = window.localStorage.getItem(LAST_ACTIVITY_KEY);
    if (!stored) return null;
    const timestamp = Number(stored);
    return Number.isFinite(timestamp) ? timestamp : null;
  } catch {
    return null;
  }
}

function recordActivity(): void {
  try { window.localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now())); } catch { /* storage may be disabled */ }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const firebaseAuth = auth;
    if (!firebaseAuth || !isFirebaseConfigured) { setLoading(false); return; }
    let unsubscribe: (() => void) | undefined;
    let active = true;
    void setPersistence(firebaseAuth, browserLocalPersistence).then(() => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(firebaseAuth, async (nextUser) => {
        if (!active) return;
        if (nextUser) {
          const lastActivity = getLastActivity();
          if (lastActivity !== null && Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
            try { await signOut(firebaseAuth); } finally {
              try { window.localStorage.removeItem(LAST_ACTIVITY_KEY); } catch { /* storage may be disabled */ }
              if (active) { setUser(null); setLoading(false); }
            }
            return;
          }
          if (lastActivity === null) recordActivity();
        } else {
          try { window.localStorage.removeItem(LAST_ACTIVITY_KEY); } catch { /* storage may be disabled */ }
        }
        if (active) { setUser(nextUser); setLoading(false); }
      }, () => { setUser(null); setLoading(false); });
    }).catch(() => { setLoading(false); });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  const signInWithGoogle = useCallback(async () => { await signIn(); }, []);
  const logout = useCallback(async () => {
    await logoutUser();
    try { window.localStorage.removeItem(LAST_ACTIVITY_KEY); } catch { /* storage may be disabled */ }
  }, []);
  useEffect(() => {
    if (!user || !auth) return;
    let timeout: ReturnType<typeof setTimeout>;
    const signOutAfterIdle = () => {
      clearTimeout(timeout);
      recordActivity();
      timeout = setTimeout(() => {
        const lastActivity = getLastActivity();
        const remaining = lastActivity === null ? 0 : IDLE_TIMEOUT_MS - (Date.now() - lastActivity);
        if (remaining > 0) {
          timeout = setTimeout(() => { void logoutUser(); }, remaining);
          return;
        }
        try { window.localStorage.removeItem(LAST_ACTIVITY_KEY); } catch { /* storage may be disabled */ }
        void logoutUser();
      }, IDLE_TIMEOUT_MS);
    };
    const activityEvents: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((event) => window.addEventListener(event, signOutAfterIdle, { passive: true }));
    signOutAfterIdle();
    return () => {
      clearTimeout(timeout);
      activityEvents.forEach((event) => window.removeEventListener(event, signOutAfterIdle));
    };
  }, [user]);
  const value = useMemo(() => ({ user, loading, isAuthenticated: Boolean(user), signInWithGoogle, logout }), [user, loading, signInWithGoogle, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
