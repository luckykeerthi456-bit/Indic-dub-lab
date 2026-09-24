import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  BriefcaseBusiness,
  Captions,
  CheckCircle2,
  CirclePlay,
  Clapperboard,
  Clock3,
  Globe2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Languages,
  Mic2,
  Megaphone,
  Newspaper,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  WandSparkles,
  Workflow,
} from "lucide-react";
import { ContactModal } from "@/components/contact-modal";
import { Header } from "@/components/header";
import { PricingCalculator } from "@/components/pricing-calculator";

const features = [
  {
    icon: WandSparkles,
    number: "01",
    title: "Neural translation built for India",
    copy: "Sarvam AI handles linguistic nuance, mixed-language speech, and regional phrasing across 12 supported languages.",
  },
  {
    icon: Mic2,
    number: "02",
    title: "Speaker identity, retained",
    copy: "Voice cloning preserves the original speaker’s character and keeps multiple speakers distinct through the dub.",
  },
  {
    icon: Languages,
    number: "03",
    title: "One upload, multilingual reach",
    copy: "Move from English or an Indian language to Hindi, Tamil, Telugu, Kannada, Malayalam, and more.",
  },
  {
    icon: Workflow,
    number: "04",
    title: "Production-ready orchestration",
    copy: "Secure upload, translation, speech generation, timing, and video export move through one monitored pipeline.",
  },
];

const useCases = [
  { icon: GraduationCap, tag: "EdTech", title: "A classroom that speaks every learner’s language.", detail: "Courses, lectures, and onboarding libraries." },
  { icon: Building2, tag: "Enterprise", title: "Training that lands consistently across every region.", detail: "Compliance, enablement, and internal communications." },
  { icon: Clapperboard, tag: "Media", title: "Turn one release into a truly national premiere.", detail: "Creator video, branded content, and OTT programming." },
  { icon: Landmark, tag: "Public sector", title: "Make essential information easier to understand.", detail: "Citizen services, campaigns, and public announcements." },
  { icon: Megaphone, tag: "Marketing", title: "Launch one campaign with a voice for every market.", detail: "Product films, customer stories, and regional advertising." },
  { icon: BriefcaseBusiness, tag: "Customer success", title: "Help every customer learn in the language they prefer.", detail: "Product onboarding, support libraries, and feature education." },
  { icon: HeartPulse, tag: "Healthcare", title: "Make health information more accessible and actionable.", detail: "Patient education, awareness programs, and staff training." },
  { icon: Newspaper, tag: "Publishing", title: "Bring interviews and explainers to new audiences faster.", detail: "Newsrooms, podcasts, documentaries, and digital publishing." },
];

const languageTicker = ["हिन्दी", "தமிழ்", "తెలుగు", "ಕನ್ನಡ", "മലയാളം", "বাংলা", "मराठी", "ગુજરાતી", "ਪੰਜਾਬੀ", "ଓଡ଼ିଆ"];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <Header />

      <section className="relative border-b border-line pb-20 pt-14 sm:pb-28 sm:pt-20">
        <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-lime/45 blur-[100px]" />
        <div className="pointer-events-none absolute -right-36 top-40 h-[400px] w-[400px] rounded-full bg-[#bbc6ff]/40 blur-[110px]" />
        <div className="container-shell relative">
          <div className="mx-auto max-w-4xl text-center">
            <span className="eyebrow rounded-full border border-[#dce2bd] bg-[#f4f8d9] px-4 py-2 text-[#58640c]">
              <span className="h-2 w-2 rounded-full bg-[#8da11f]" /> Powered by Sarvam AI
            </span>
            <h1 className="mt-7 text-[clamp(3rem,7vw,6.3rem)] font-extrabold leading-[0.98]">
              One story.<br />
              <span className="text-cobalt">Every language.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
              Create natural, audience-ready video in 10+ Indian languages with one streamlined localization workspace.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/dashboard" className="button-primary w-full sm:w-auto">
                Dub your first video free <ArrowRight size={18} />
              </Link>
              <a href="#workflow" className="button-secondary w-full sm:w-auto">
                <CirclePlay size={18} /> See how it works
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-cobalt" /> Start instantly</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-cobalt" /> First minute included</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-cobalt" /> Production-ready exports</span>
            </div>
          </div>

          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="absolute -inset-3 -z-10 rounded-[28px] bg-lime" />
            <div className="overflow-hidden rounded-3xl border border-black/15 bg-ink p-2 shadow-lift">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-[#171e2c] fine-grid">
                <div className="absolute inset-x-0 top-0 flex h-14 items-center justify-between border-b border-white/10 px-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-white/70"><span className="h-2 w-2 rounded-full bg-[#76de8c]" /> Source · English</div>
                  <div className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/70">Target · हिन्दी</div>
                </div>
                <div className="absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <button type="button" aria-label="Preview localized video" className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-lime text-ink shadow-2xl transition hover:scale-105">
                      <Play size={28} fill="currentColor" className="ml-1" />
                    </button>
                    <p className="mt-5 text-sm font-bold text-white">Product keynote · Hindi dub</p>
                    <p className="mt-1 text-xs text-white/45">Voice preserved · Timing aligned</p>
                  </div>
                </div>
                <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/10 bg-black/35 p-4 backdrop-blur-md">
                  <div className="flex h-8 items-center gap-1" aria-hidden="true">
                    {Array.from({ length: 72 }).map((_, index) => (
                      <span key={index} className="wave-bar w-full rounded-full bg-lime" style={{ height: `${8 + ((index * 17) % 22)}px`, animationDelay: `${(index % 10) * 80}ms` }} />
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-white/55"><span>00:00</span><span>01:32</span></div>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 top-12 hidden rounded-2xl border border-line bg-white p-4 shadow-xl md:block">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf0ff] text-cobalt"><Captions size={19} /></span><div><p className="text-xs font-black">Translation locked</p><p className="mt-0.5 text-[11px] text-slate-500">98.4% speech coverage</p></div></div>
            </div>
            <div className="absolute -left-3 bottom-12 hidden rounded-2xl border border-line bg-white p-4 shadow-xl md:block">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f2f8cf] text-[#718112]"><Clock3 size={19} /></span><div><p className="text-xs font-black">Export ready</p><p className="mt-0.5 text-[11px] text-slate-500">MP4 · Voice cloned</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-white py-5" aria-label="Supported languages">
        <div className="flex min-w-max items-center justify-center gap-8 px-4 text-lg font-black text-slate-400 sm:gap-12">
          {languageTicker.map((language) => <span key={language}>{language}</span>)}
        </div>
      </div>

      <section id="showcase" className="border-b border-line bg-white py-20 sm:py-28">
        <div className="container-shell">
          <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
            <div><span className="eyebrow text-cobalt">Tamil to Telugu showcase</span><h2 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-6xl">Hear the story travel.</h2></div>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 lg:ml-auto">Compare the original Tamil short-film trailer with its Telugu dub. The localized version keeps the visual timing intact while making the dialogue accessible to a new audience.</p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <article className="overflow-hidden rounded-3xl border border-line bg-ink shadow-lift">
              <video src="/videos/tamil-original.mp4" controls preload="metadata" playsInline className="aspect-video w-full bg-black object-contain" aria-label="Original Tamil short-film trailer" />
              <div className="flex items-center justify-between gap-4 p-5 text-white"><div><p className="text-xs font-black uppercase tracking-[0.12em] text-lime">Original</p><h3 className="mt-1 text-xl font-extrabold">Tamil</h3></div><span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/60">Source film</span></div>
            </article>
            <article className="overflow-hidden rounded-3xl border border-line bg-ink shadow-lift">
              <video src="/videos/telugu-dub.mp4" controls preload="metadata" playsInline className="aspect-video w-full bg-black object-contain" aria-label="Telugu dubbed short-film trailer" />
              <div className="flex items-center justify-between gap-4 p-5 text-white"><div><p className="text-xs font-black uppercase tracking-[0.12em] text-lime">Dubbed</p><h3 className="mt-1 text-xl font-extrabold">Telugu</h3></div><span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/60">Localized version</span></div>
            </article>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-28">
        <div className="container-shell">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <span className="eyebrow text-cobalt">Enterprise-grade localization</span>
              <h2 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-6xl">Built for nuance.<br />Designed for scale.</h2>
            </div>
            <p className="max-w-xl text-lg leading-8 text-slate-600 lg:ml-auto">A focused pipeline for organizations that need Indian-language video to feel native, stay on-brand, and ship without a maze of tools.</p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {features.map((feature, index) => (
              <article key={feature.title} className={`group relative min-h-[280px] overflow-hidden rounded-3xl border border-line p-7 sm:p-9 ${index === 0 ? "bg-cobalt text-white" : "bg-white"}`}>
                <div className="flex items-start justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${index === 0 ? "bg-white/10 text-lime" : "bg-cloud text-cobalt"}`}><feature.icon size={23} /></span>
                  <span className={`text-sm font-black ${index === 0 ? "text-white/35" : "text-slate-300"}`}>{feature.number}</span>
                </div>
                <div className="mt-16">
                  <h3 className="max-w-md text-2xl font-extrabold leading-snug">{feature.title}</h3>
                  <p className={`mt-3 max-w-lg leading-7 ${index === 0 ? "text-white/70" : "text-slate-600"}`}>{feature.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="border-y border-line bg-ink py-20 text-white sm:py-28">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div><span className="eyebrow text-lime">One continuous workflow</span><h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] sm:text-6xl">From source video to local voice in four moves.</h2></div>
            <Link href="/dashboard" className="button-primary shrink-0">Open the studio <ArrowRight size={18} /></Link>
          </div>
          <div className="mt-14 grid gap-3 md:grid-cols-4">
            {[
              ["01", Radio, "Upload", "Add an MP4, MOV, or WebM and review the project estimate."],
              ["02", Languages, "Configure", "Choose source, target language, and a preserved or preset voice."],
              ["03", Sparkles, "Localize", "Resonance translates, voices, and aligns every spoken segment."],
              ["04", Captions, "Export", "Compare the result and download the finished dubbed video."],
            ].map(([number, Icon, title, copy]) => {
              const StepIcon = Icon as typeof Radio;
              return <article key={String(number)} className="rounded-3xl border border-white/10 bg-white/[0.045] p-6"><div className="flex items-center justify-between"><span className="text-xs font-black text-white/35">{String(number)}</span><StepIcon size={21} className="text-lime" /></div><h3 className="mt-16 text-xl font-black">{String(title)}</h3><p className="mt-3 text-sm leading-6 text-white/55">{String(copy)}</p></article>;
            })}
          </div>
        </div>
      </section>

      <section id="use-cases" className="py-20 sm:py-28">
        <div className="container-shell">
          <div className="mx-auto max-w-3xl text-center"><span className="eyebrow text-cobalt">Built for consequential content</span><h2 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-6xl">Speak to the whole market.</h2><p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">Turn the content you already trust into language experiences your audience can trust.</p></div>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {useCases.map((item) => <article key={item.tag} className="group rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-1 hover:shadow-lift sm:p-9"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime"><item.icon size={22} /></span><span className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">{item.tag}</span></div><h3 className="mt-14 max-w-lg text-2xl font-extrabold leading-snug">{item.title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{item.detail}</p></article>)}
          </div>
        </div>
      </section>

      <section id="pricing" className="bg-cloud py-20 sm:py-28">
        <div className="container-shell"><PricingCalculator /></div>
      </section>

      <section id="enterprise" className="py-20 sm:py-28">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-3xl bg-cobalt px-7 py-16 text-center text-white sm:px-12 sm:py-24">
            <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full border-[48px] border-white/[0.06]" /><div className="absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-lime/20 blur-2xl" />
            <div className="relative mx-auto max-w-3xl"><span className="eyebrow text-lime">Your first minute is included</span><h2 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-7xl">Make your next video multilingual.</h2><p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/70">Open the studio with 100 credits and experience a complete localization workflow from upload to export.</p><Link href="/dashboard" className="mt-9 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-lime px-7 py-4 text-sm font-black text-ink transition hover:bg-white">Open Resonance Studio <ArrowRight size={18} /></Link></div>
          </div>
        </div>
      </section>

      <footer className="bg-ink py-14 text-white">
        <div className="container-shell">
          <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-start">
            <div><div className="flex items-center gap-2.5 font-black"><span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-ink"><Sparkles size={18} /></span> Resonance Dubbing Lab</div><p className="mt-5 max-w-md text-sm leading-7 text-white/50">Indian-language video localization powered by Sarvam AI. Built for teams with something important to say.</p></div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:gap-x-14"><a href="#features" className="font-semibold text-white/65 hover:text-white">Features</a><a href="#pricing" className="font-semibold text-white/65 hover:text-white">Pricing</a><a href="#use-cases" className="font-semibold text-white/65 hover:text-white">Use cases</a><ContactModal /><Link href="/privacy-policy" className="font-semibold text-white/65 hover:text-white">Privacy policy</Link><Link href="/terms-and-conditions" className="font-semibold text-white/65 hover:text-white">Terms</Link><Link href="/refund-policy" className="font-semibold text-white/65 hover:text-white">No refund policy</Link><Link href="/dashboard" className="font-semibold text-white/65 hover:text-white">Dashboard</Link></div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row"><span>© 2026 Resonance Dubbing Lab. Developed by PRAGYASHAL CLOUD SOLUTIONS.</span><span className="flex items-center gap-2"><ShieldCheck size={14} /> Secure media processing</span></div>
        </div>
      </footer>
    </main>
  );
}
