"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LogOut } from "lucide-react";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated, user, logout } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  async function handleLogout() {
    setLogoutError(null);
    try {
      await logout();
      router.replace("/login");
    } catch {
      setLogoutError("Could not sign out. Please try again.");
    }
  }
  useEffect(() => { if (!loading && !isAuthenticated) router.replace("/login"); }, [loading, isAuthenticated, router]);
  if (loading || !isAuthenticated) return <main className="grid min-h-screen place-items-center text-sm font-semibold text-slate-500" aria-live="polite">{loading ? "Checking your session…" : "Redirecting to sign in…"}</main>;
  return <><div className="fixed right-4 top-4 z-[60] flex items-center gap-2 rounded-full border border-line bg-white/95 py-1.5 pl-2 pr-2 shadow-lg backdrop-blur sm:right-6 sm:top-5 sm:gap-3 sm:pl-3">
    {user?.photoURL ? <img src={user.photoURL} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer"/> : <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-xs font-black">{user?.displayName?.[0] ?? "R"}</span>}
    <span className="hidden max-w-36 truncate text-xs font-bold sm:block">{user?.displayName || user?.email}</span>
    <button type="button" onClick={handleLogout} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-bold text-white transition hover:bg-cobalt" aria-label="Sign out"><LogOut size={14}/><span className="hidden sm:inline">Sign out</span></button>
  </div>{logoutError && <p role="alert" className="fixed right-4 top-16 z-[60] rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 shadow-lg">{logoutError}</p>}<div key={user?.uid}>{children}</div></>;
}
