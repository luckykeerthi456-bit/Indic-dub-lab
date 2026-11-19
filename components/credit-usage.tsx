"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Coins, LoaderCircle, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useGuestSession } from "@/components/guest-session-provider";
import { authenticatedFetch } from "@/lib/authenticated-fetch";

type Transaction = { id: string; amount: number; description: string; createdAt: string };

export function CreditUsage() {
  const { sessionId, credits, loading: sessionLoading } = useGuestSession();
  const [data, setData] = useState<{ summary: { added: number; used: number }; transactions: Transaction[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    authenticatedFetch(`/api/credits/usage?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" }).then(async (response) => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || "Could not load credit usage.");
      setData(payload);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load credit usage."));
  }, [sessionId]);

  return <div className="dashboard-shell min-h-screen bg-cloud">
    <header className="border-b border-line bg-white"><div className="container-shell flex min-h-[68px] items-center justify-between gap-3 py-2.5"><div className="flex min-w-0 items-center gap-3"><Link href="/dashboard" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white" aria-label="Back to studio"><ArrowLeft size={18} /></Link><div className="min-w-0"><div className="flex items-center gap-2 font-extrabold"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink text-lime"><Sparkles size={16} /></span><span className="truncate">Indic dub studio</span></div><p className="hidden text-xs font-semibold text-slate-500 sm:block">Credit usage</p></div></div><Link href="/dashboard" className="button-dark min-h-10 px-4">New dub <ArrowUpRight size={16} /></Link></div></header>
    <main className="container-shell py-8 sm:py-12">
      <div className="max-w-3xl"><span className="eyebrow text-cobalt">Account overview</span><h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">Credit usage</h1><p className="mt-3 text-slate-600">A clear record of credits added, used, and returned for this guest session.</p></div>
      {error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{error}</div>}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[{ label: "Available", value: credits, icon: Coins, tone: "bg-ink text-lime" }, { label: "Credits added", value: data?.summary.added, icon: TrendingUp, tone: "bg-[#eaf7ce] text-[#5e6b12]" }, { label: "Credits used", value: data?.summary.used, icon: TrendingDown, tone: "bg-[#edf0ff] text-cobalt" }].map((item) => <article key={item.label} className="rounded-3xl border border-line bg-white p-6"><span className={`grid h-11 w-11 place-items-center rounded-2xl ${item.tone}`}><item.icon size={20} /></span><p className="mt-7 text-sm font-bold text-slate-500">{item.label}</p><p className="mt-1 text-3xl font-extrabold">{sessionLoading || !data ? "—" : Number(item.value || 0).toLocaleString("en-IN")}</p></article>)}
      </div>
      <section className="mt-5 overflow-hidden rounded-3xl border border-line bg-white"><div className="border-b border-line p-5 sm:p-7"><h2 className="text-xl font-extrabold">Activity</h2><p className="mt-1 text-sm text-slate-500">Latest transactions appear first.</p></div>{!data ? <div className="grid min-h-40 place-items-center"><LoaderCircle className="animate-spin text-cobalt" /></div> : data.transactions.length ? <div>{data.transactions.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-0 sm:px-7"><div className="min-w-0"><p className="truncate text-sm font-bold">{item.description.replace(/^Mock top-up/, "Credit top-up")}</p><p className="mt-1 text-xs font-semibold text-slate-400">{new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div><span className={`shrink-0 text-base font-extrabold ${item.amount > 0 ? "text-green-600" : "text-ink"}`}>{item.amount > 0 ? "+" : ""}{item.amount}</span></div>)}</div> : <div className="p-8 text-center text-sm font-semibold text-slate-500">No credit activity yet.</div>}</section>
    </main>
  </div>;
}
