"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Languages, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";

export default function LoginPage() {
  const { loading, isAuthenticated } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && isAuthenticated) router.replace("/dashboard"); }, [loading, isAuthenticated, router]);
  if (loading || isAuthenticated) return <main className="grid min-h-screen place-items-center text-sm font-semibold text-slate-500" aria-live="polite">Checking your session…</main>;
  return <main className="min-h-screen overflow-hidden bg-[#d7e2f7]">
    <div className="absolute inset-x-0 top-0 h-[440px] bg-ink" />
    <div className="absolute -right-24 top-4 h-80 w-80 rounded-full bg-cobalt/35 blur-[100px]" />
    <div className="absolute -left-20 top-48 h-72 w-72 rounded-full bg-lime/20 blur-[100px]" />
    <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8">
      <Link href="/" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-white/70 transition hover:text-white"><ArrowLeft size={16}/> Back to Indic dub studio</Link>
      <div className="my-auto grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_.9fr] lg:gap-20">
        <section className="text-white">
          <span className="eyebrow rounded-full border border-gray/15 bg-gray/[.07] px-4 py-2 text-lime"><Sparkles size={14}/> Your voice, everywhere</span>
          <h1 className="mt-7 max-w-xl text-5xl font-extrabold leading-[1.04] sm:text-6xl">Every story deserves to be heard.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-white/65">Sign in to open your dubbing studio, keep projects moving, and bring your videos to every language.</p>
          <div className="mt-9 flex flex-wrap gap-3 text-sm font-bold text-white/70"><span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2"><Languages size={16} className="text-lime"/> 10+ Indian languages</span><span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2"><ShieldCheck size={16} className="text-lime"/> Secure account access</span></div>
        </section>
        <section className="rounded-[28px] border border-white/70 bg-white p-7 shadow-[0_28px_90px_rgba(14,27,51,.18)] sm:p-10">
          <div className="mb-8"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime text-ink"><Sparkles size={22}/></span><h2 className="mt-6 text-3xl font-extrabold">Welcome to Indic dub studio</h2><p className="mt-2 text-sm leading-6 text-slate-500">Sign in to continue to your workspace.</p></div>
          <GoogleLoginButton />
          <p className="mt-6 text-center text-xs leading-5 text-slate-400">By continuing, you agree to our <Link className="font-bold text-cobalt hover:underline" href="/terms-and-conditions">Terms</Link> and <Link className="font-bold text-cobalt hover:underline" href="/privacy-policy">Privacy Policy</Link>.</p>
        </section>
      </div>
      <div className="flex items-center justify-between text-xs font-semibold text-slate-400"><span>© {new Date().getFullYear()} Indic dub studio</span><span>Made for every voice.</span></div>
    </div>
  </main>;
}
