"use client";

import Link from "next/link";
import { ArrowUpRight, Coins, Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useGuestSession } from "@/components/guest-session-provider";

const links = [
  ["Features", "/#features"],
  ["Use cases", "/#use-cases"],
  ["Pricing", "/#pricing"],
  ["Enterprise", "/#enterprise"],
] as const;

export function Header() {
  const { credits, loading } = useGuestSession();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-[#fbfcfe]/92 backdrop-blur-xl">
      <div className="container-shell flex h-[72px] items-center justify-between gap-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 font-extrabold" aria-label="Resonance Dubbing Lab home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lime">
            <Sparkles size={18} strokeWidth={2.5} />
          </span>
          <span className="truncate text-sm sm:text-lg">Resonance Dubbing Lab</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="text-sm font-semibold text-slate-600 transition hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[#d8dccf] bg-white px-4 text-sm font-bold">
            <Coins size={16} className="text-cobalt" />
            {loading ? "—" : credits.toLocaleString("en-IN")} credits
          </span>
          <Link href="/dashboard" className="button-dark min-h-10 px-4">
            Open studio <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white sm:hidden"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="container-shell border-t border-line py-4 sm:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-bold hover:bg-white">
                {label}
              </Link>
            ))}
            <Link href="/dashboard" onClick={() => setOpen(false)} className="button-primary mt-2">
              Open dashboard
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
