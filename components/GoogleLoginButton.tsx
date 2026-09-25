"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getAuthErrorMessage } from "@/services/authService";

export function GoogleLoginButton() {
  const { signInWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function handleClick() {
    setPending(true); setError(null);
    try { await signInWithGoogle(); }
    catch (caught) { setError(getAuthErrorMessage(caught)); }
    finally { setPending(false); }
  }
  return <div>
    <button type="button" onClick={handleClick} disabled={pending} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-ink px-6 text-sm font-extrabold text-white shadow-lg transition hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-60" aria-busy={pending}>
      {pending ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/35 border-t-white" aria-hidden="true" /> : <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9Z"/><path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#4CAF50" d="M12.8 27.9a12 12 0 0 1 0-7.8v-5.2H5.9a20 20 0 0 0 0 18.2l6.9-5.2Z"/><path fill="#1976D2" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.7 29.5 4 24 4A20 20 0 0 0 5.9 14.9l6.9 5.2c1.6-4.7 6-8.2 11.2-8.2Z"/></svg>}
      {pending ? "Connecting to Google…" : "Continue with Google"}
    </button>
    {error && <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-800">{error}</p>}
  </div>;
}
