"use client";

import { ArrowRight, Check, IndianRupee } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function PricingCalculator() {
  const [minutes, setMinutes] = useState(10);
  const credits = minutes * 100;

  return (
    <div className="surface overflow-hidden">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="p-7 sm:p-10 lg:p-12">
          <span className="eyebrow text-cobalt">Simple usage pricing</span>
          <h3 className="mt-5 max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">
            Plan your localization budget in seconds.
          </h3>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Indic dub studio bills in one-minute increments at 100 credits per minute. One credit equals one rupee.
          </p>

          <div className="mt-9">
            <div className="mb-4 flex items-center justify-between gap-4">
              <label htmlFor="duration" className="text-sm font-extrabold">Video duration</label>
              <span className="rounded-full bg-cloud px-3 py-1.5 text-sm font-black">{minutes} min</span>
            </div>
            <input
              id="duration"
              type="range"
              min="1"
              max="60"
              value={minutes}
              onChange={(event) => setMinutes(Number(event.target.value))}
              className="h-2 w-full cursor-pointer accent-cobalt"
            />
            <div className="mt-3 flex justify-between text-xs font-semibold text-slate-500">
              <span>1 minute</span>
              <span>60 minutes</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-700">
            <span className="flex items-center gap-2"><Check size={16} className="text-cobalt" /> No subscription</span>
            <span className="flex items-center gap-2"><Check size={16} className="text-cobalt" /> First minute free</span>
            <span className="flex items-center gap-2"><Check size={16} className="text-cobalt" /> Credits never expire</span>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-ink p-7 text-white sm:p-10 lg:p-12">
          <div>
            <p className="text-sm font-bold text-white/60">Estimated project cost</p>
            <div className="mt-5 flex items-start">
              <IndianRupee size={28} className="mt-2 text-lime" />
              <span className="text-6xl font-extrabold tracking-[0.01em]">{credits.toLocaleString("en-IN")}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-white/60">{credits.toLocaleString("en-IN")} credits</p>
          </div>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/65">Trial credit</span>
              <span className="font-extrabold text-lime">− ₹100</span>
            </div>
            <div className="my-4 h-px bg-white/10" />
            <div className="flex items-center justify-between">
              <span className="font-bold">First project total</span>
              <span className="text-xl font-black">₹{Math.max(0, credits - 100).toLocaleString("en-IN")}</span>
            </div>
          </div>
          <Link href="/dashboard" className="mt-6 inline-flex items-center justify-between rounded-full bg-lime px-5 py-4 text-sm font-black text-ink transition hover:bg-[#ebfa94]">
            Start with 100 free credits <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
