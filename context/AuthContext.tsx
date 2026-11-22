"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { browserSessionPersistence, onAuthStateChanged, setPersistence, type User } from "firebase/auth";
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const firebaseAuth = auth;
    if (!firebaseAuth || !isFirebaseConfigured) { setLoading(false); return; }
    let unsubscribe: (() => void) | undefined;
    let active = true;
    void setPersistence(firebaseAuth, browserSessionPersistence).then(() => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(firebaseAuth, (nextUser) => { setUser(nextUser); setLoading(false); }, () => { setUser(null); setLoading(false); });
    }).catch(() => { setLoading(false); });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  const signInWithGoogle = useCallback(async () => { await signIn(); }, []);
  const logout = useCallback(async () => { await logoutUser(); }, []);
  useEffect(() => {
    if (!user || !auth) return;
    let timeout: ReturnType<typeof setTimeout>;
    const signOutAfterIdle = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => { void logoutUser(); }, IDLE_TIMEOUT_MS);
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
