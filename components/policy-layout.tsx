import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export function PolicyLayout({ title, summary, children }: { title: string; summary: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-cloud">
      <header className="border-b border-line bg-white">
        <div className="container-shell flex min-h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 font-extrabold"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-lime"><Sparkles size={18} /></span><span className="truncate">Resonance Dubbing Lab</span></Link>
          <Link href="/" className="button-secondary min-h-10 px-4"><ArrowLeft size={16} /> Home</Link>
        </div>
      </header>
      <div className="container-shell py-12 sm:py-20">
        <article className="mx-auto max-w-4xl rounded-3xl border border-line bg-white p-6 shadow-lift sm:p-10 lg:p-14">
          <p className="eyebrow text-cobalt">Legal · Effective 23 September 2026</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{summary}</p>
          <div className="policy-copy mt-10 border-t border-line pt-8">{children}</div>
        </article>
        <nav className="mx-auto mt-7 flex max-w-4xl flex-wrap gap-4 text-sm font-bold text-slate-600" aria-label="Policy navigation"><Link href="/privacy-policy">Privacy policy</Link><Link href="/terms-and-conditions">Terms and conditions</Link><Link href="/refund-policy">No refund policy</Link></nav>
      </div>
    </main>
  );
}
