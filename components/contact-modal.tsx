"use client";

import { ArrowRight, Building2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ContactModal() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);

  return (
    <>
      <button type="button" className="text-sm font-semibold text-white/65 hover:text-white" onClick={() => setOpen(true)}>
        Enterprise contact
      </button>
      {open && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <section className="dialog-card p-6 sm:p-8" role="dialog" aria-modal="true" aria-labelledby="enterprise-title">
            <div className="flex items-start justify-between gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime"><Building2 size={20} /></span>
              <button ref={closeButton} type="button" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {sent ? (
              <div className="py-8 text-center">
                <h2 id="enterprise-title" className="text-3xl font-black tracking-tight">Thanks — you’re on the list.</h2>
                <p className="mx-auto mt-3 max-w-sm leading-7 text-slate-600">We’ve saved your interest. The Indic dub studio team will follow up with next steps.</p>
                <button type="button" className="button-dark mt-7" onClick={() => setOpen(false)}>Done</button>
              </div>
            ) : (
              <>
                <h2 id="enterprise-title" className="mt-7 text-3xl font-extrabold leading-tight">Scale Indian-language video across your organization.</h2>
                <p className="mt-3 leading-7 text-slate-600">Tell us what you localize and we’ll map the workflow, volume, and rollout.</p>
                <form className="mt-7 grid gap-4" onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
                  <label className="grid gap-2 text-sm font-bold">Work email<input required type="email" className="text-field" placeholder="you@company.com" /></label>
                  <label className="grid gap-2 text-sm font-bold">Monthly video volume<select className="select-field" defaultValue="100-500"><option value="under-100">Under 100 minutes</option><option value="100-500">100–500 minutes</option><option value="500-plus">500+ minutes</option></select></label>
                  <button className="button-primary mt-2" type="submit">Request a consultation <ArrowRight size={17} /></button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
