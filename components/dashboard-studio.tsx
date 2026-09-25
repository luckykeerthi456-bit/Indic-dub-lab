"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Coins,
  Download,
  FileVideo2,
  Gauge,
  Languages,
  LoaderCircle,
  Mic2,
  Plus,
  RotateCcw,
  Sparkles,
  UploadCloud,
  WandSparkles,
  X,
} from "lucide-react";
import { DragEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGuestSession } from "@/components/guest-session-provider";
import { authenticatedFetch } from "@/lib/authenticated-fetch";
import { auth } from "@/lib/firebase";

const languages = [
  ["en-IN", "English"],
  ["hi-IN", "Hindi"],
  ["bn-IN", "Bengali"],
  ["gu-IN", "Gujarati"],
  ["kn-IN", "Kannada"],
  ["ml-IN", "Malayalam"],
  ["mr-IN", "Marathi"],
  ["or-IN", "Odia"],
  ["pa-IN", "Punjabi"],
  ["ta-IN", "Tamil"],
  ["te-IN", "Telugu"],
  ["as-IN", "Assamese"],
] as const;

type DubbingJob = {
  id: string;
  sourceLanguage: string;
  targetLanguage: string;
  voiceMode: string;
  fileName: string;
  fileSize: number;
  durationSec: number;
  creditsCharged: number;
  status: string;
  progress: number;
  currentStep: string | null;
  outputUrl: string | null;
  errorMessage: string | null;
  refunded: boolean;
  createdAt: string;
};

function formatDuration(seconds: number) {
  const rounded = Math.max(0, Math.round(seconds));
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}

function formatBytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(bytes > 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

function languageName(code: string) {
  return languages.find(([value]) => value === code)?.[1] || code;
}

function extractError(payload: unknown, fallback: string) {
  if (typeof payload === "object" && payload) {
    const error = (payload as { error?: { message?: string } }).error;
    if (error?.message) return error.message;
  }
  return fallback;
}

function TopUpModal({ onClose, onAdded }: { onClose: () => void; onAdded: (credits: number) => void }) {
  const { sessionId } = useGuestSession();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => closeRef.current?.focus(), []);

  async function add(amount: number) {
    if (!sessionId) return;
    setBusy(amount);
    setError(null);
    try {
      const response = await authenticatedFetch("/api/credits/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, amount }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(extractError(data, "Top-up failed."));
      onAdded(data.creditBalance);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Top-up failed.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog-card p-6 sm:p-8" role="dialog" aria-modal="true" aria-labelledby="topup-title">
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime"><Coins size={22} /></span>
          <button ref={closeRef} type="button" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <h2 id="topup-title" className="mt-7 text-3xl font-extrabold leading-tight">Add credits</h2>
        <p className="mt-3 leading-7 text-slate-600">Choose the capacity you need for your next localization project.</p>
        <div className="mt-7 grid gap-3">
          {[100, 500, 1000].map((amount) => (
            <button key={amount} type="button" disabled={busy !== null} onClick={() => void add(amount)} className="flex items-center justify-between rounded-2xl border border-line bg-white p-5 text-left transition hover:border-cobalt hover:shadow-md disabled:opacity-60">
              <span><span className="block text-lg font-black">{amount.toLocaleString("en-IN")} credits</span><span className="mt-1 block text-xs font-semibold text-slate-500">₹{amount.toLocaleString("en-IN")} · {amount / 100} dubbed {amount === 100 ? "minute" : "minutes"}</span></span>
              {busy === amount ? <LoaderCircle size={20} className="animate-spin" /> : <ChevronRight size={20} />}
            </button>
          ))}
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        <p className="mt-5 text-xs font-semibold text-slate-500">Preview mode · credits are added instantly without payment.</p>
      </section>
    </div>
  );
}

export function DashboardStudio() {
  const { sessionId, credits, loading: sessionLoading, error: sessionError, setCredits } = useGuestSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceKind, setSourceKind] = useState<"upload" | "youtube">("upload");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeVideo, setYoutubeVideo] = useState<{ videoId: string; title: string; durationSec: number } | null>(null);
  const [isInspectingYoutube, setIsInspectingYoutube] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(0);
  const [sourceLanguage, setSourceLanguage] = useState("auto");
  const [targetLanguage, setTargetLanguage] = useState("hi-IN");
  const [voiceMode, setVoiceMode] = useState("clone");
  const [estimate, setEstimate] = useState<{ requiredCredits: number; hasSufficientCredits: boolean } | null>(null);
  const [activeJob, setActiveJob] = useState<DubbingJob | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTopUp, setShowTopUp] = useState(false);
  const [jobs, setJobs] = useState<DubbingJob[]>([]);

  const loadAccount = useCallback(async () => {
    if (!sessionId) return;
    const response = await authenticatedFetch(`/api/session/${encodeURIComponent(sessionId)}`, { cache: "no-store" });
    const data = await response.json();
    if (response.ok) {
      setCredits(data.creditBalance);
      setJobs(data.jobs || []);
    }
  }, [sessionId, setCredits]);

  useEffect(() => { void loadAccount(); }, [loadAccount]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  useEffect(() => {
    if (!sessionId || durationSec <= 0) {
      setEstimate(null);
      return;
    }
    const controller = new AbortController();
    void authenticatedFetch("/api/dubbing/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, durationSec }),
      signal: controller.signal,
    }).then(async (response) => {
      const data = await response.json();
      if (response.ok) setEstimate(data);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [sessionId, durationSec, credits]);

  useEffect(() => {
    if (!activeJob || !sessionId || ["COMPLETED", "FAILED"].includes(activeJob.status)) return;
    let stopped = false;
    let timeout: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const response = await authenticatedFetch(
          `/api/dubbing/jobs/${encodeURIComponent(activeJob!.id)}/status?sessionId=${encodeURIComponent(sessionId!)}`,
          { cache: "no-store" },
        );
        const data = await response.json();
        if (!response.ok) throw new Error(extractError(data, "Could not refresh the dubbing job."));
        if (stopped) return;
        setActiveJob(data.job);
        setCredits(data.creditBalance);
        if (["COMPLETED", "FAILED"].includes(data.job.status)) {
          setIsSubmitting(false);
          await loadAccount();
          return;
        }
        timeout = setTimeout(poll, 10_000);
      } catch (caught) {
        if (!stopped) {
          setError(caught instanceof Error ? caught.message : "Could not refresh the dubbing job.");
          timeout = setTimeout(poll, 15_000);
        }
      }
    }

    timeout = setTimeout(poll, 2500);
    return () => { stopped = true; clearTimeout(timeout); };
  }, [activeJob?.id, activeJob?.status, sessionId, setCredits, loadAccount]);

  function resetFile() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setFile(null);
    setPreviewUrl(null);
    setDurationSec(0);
    setEstimate(null);
    setYoutubeUrl("");
    setYoutubeVideo(null);
    setSourceKind("upload");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function changeSourceKind(kind: "upload" | "youtube") {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setFile(null);
    setPreviewUrl(null);
    setDurationSec(0);
    setEstimate(null);
    setYoutubeUrl("");
    setYoutubeVideo(null);
    setSourceKind(kind);
    setError(null);
  }

  function chooseFile(nextFile: File | undefined) {
    if (!nextFile) return;
    const extension = nextFile.name.split(".").pop()?.toLowerCase();
    if (!extension || !["mp4", "mov", "webm"].includes(extension)) {
      setError("Choose an MP4, MOV, or WebM video.");
      return;
    }
    if (nextFile.size > 50 * 1024 * 1024) {
      setError("This file is over the 50 MB upload limit.");
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(nextFile);
    objectUrlRef.current = url;
    setFile(nextFile);
    setYoutubeUrl("");
    setYoutubeVideo(null);
    setPreviewUrl(url);
    setDurationSec(0);
    setActiveJob(null);
    setError(null);
  }

  async function inspectYoutube() {
    if (!sessionId || !youtubeUrl.trim()) return;
    setIsInspectingYoutube(true);
    setYoutubeVideo(null);
    setDurationSec(0);
    setEstimate(null);
    setError(null);
    try {
      const response = await authenticatedFetch("/api/youtube/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, url: youtubeUrl.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(extractError(data, "Could not read this YouTube video."));
      setYoutubeVideo({ videoId: data.videoId, title: data.title, durationSec: data.durationSec });
      setDurationSec(data.durationSec);
      setActiveJob(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not read this YouTube video.");
    } finally {
      setIsInspectingYoutube(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  const canSubmit = Boolean(
    (file || youtubeVideo) && sessionId && durationSec > 0 && estimate?.hasSufficientCredits && !isSubmitting && !activeJob,
  );

  async function startDubbing() {
    if ((!file && !youtubeVideo) || !sessionId) return;
    setError(null);
    setIsSubmitting(true);
    setUploadProgress(1);

    const form = new FormData();
    if (file) form.append("file", file);
    else form.append("youtubeUrl", youtubeUrl.trim());
    form.append("sessionId", sessionId);
    form.append("sourceLanguage", sourceLanguage);
    form.append("targetLanguage", targetLanguage);
    form.append("voiceMode", voiceMode);
    form.append("clientDurationSec", String(durationSec));

    const request = new XMLHttpRequest();
    request.open("POST", "/api/dubbing/process");
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      setError("Your sign-in session is unavailable. Sign in again and retry.");
      setIsSubmitting(false);
      return;
    }
    try {
      request.setRequestHeader("Authorization", `Bearer ${await currentUser.getIdToken()}`);
    } catch {
      setError("Could not verify your sign-in. Sign in again and retry.");
      setIsSubmitting(false);
      return;
    }
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) setUploadProgress(Math.max(1, Math.round((event.loaded / event.total) * 12)));
    };
    request.onload = () => {
      let data: unknown = null;
      try { data = JSON.parse(request.responseText); } catch { data = null; }
      if (request.status >= 200 && request.status < 300) {
        const result = data as { job: DubbingJob; creditBalance: number };
        setActiveJob(result.job);
        setCredits(result.creditBalance);
        setUploadProgress(18);
        void loadAccount();
      } else {
        setError(extractError(data, "The dubbing job could not be started."));
        setIsSubmitting(false);
        setUploadProgress(0);
        void loadAccount();
      }
    };
    request.onerror = () => {
      setError("The upload was interrupted. Check your connection and retry.");
      setIsSubmitting(false);
      setUploadProgress(0);
    };
    request.send(form);
  }

  function startAnother() {
    setActiveJob(null);
    setIsSubmitting(false);
    setUploadProgress(0);
    resetFile();
  }

  const progress = activeJob?.progress ?? uploadProgress;
    const progressLabel = activeJob?.currentStep || (isSubmitting ? (file ? (uploadProgress >= 12 ? "Validating media & language" : "Uploading video") : "Fetching YouTube video") : "Ready");
  const stages = useMemo(() => [
    ["Upload", 5],
    ["Analyze", 18],
    ["Translate & voice", 38],
    ["Render", 92],
    ["Ready", 100],
  ] as const, []);

  const isComplete = activeJob?.status === "COMPLETED" && activeJob.outputUrl;
  const isFailed = activeJob?.status === "FAILED";

  return (
    <div className="dashboard-shell min-h-screen overflow-x-hidden bg-cloud">
      <header className="border-b border-line bg-[#fbfcfe]">
        <div className="container-shell flex min-h-[68px] items-center justify-between gap-3 py-2.5">
          <div className="flex items-center gap-4">
            <Link href="/" className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white" aria-label="Back to home"><ArrowLeft size={18} /></Link>
            <div><div className="flex items-center gap-2 font-extrabold"><span className="grid h-8 w-8 place-items-center rounded-xl bg-ink text-lime"><Sparkles size={16} /></span> <span className="hidden sm:inline">Resonance Studio</span><span className="sm:hidden">Resonance</span></div><p className="mt-0.5 hidden text-xs font-semibold text-slate-500 sm:block">Video localization workspace</p></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/dashboard/credits" className="rounded-full border border-line bg-white px-3 py-2 text-xs font-black transition hover:border-cobalt sm:px-4 sm:text-sm"><Coins size={15} className="mr-1.5 inline text-cobalt" />{sessionLoading ? "—" : credits.toLocaleString("en-IN")} <span className="hidden text-slate-500 sm:inline">credits</span></Link>
            <button type="button" className="button-dark min-h-10 px-3 sm:px-4" onClick={() => setShowTopUp(true)}><Plus size={16} /> <span className="hidden sm:inline">Add credits</span></button>
          </div>
        </div>
      </header>

      <main className="container-shell py-6 sm:py-8 lg:py-10">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><span className="eyebrow text-cobalt">New dubbing project</span><h1 className="mt-2.5 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[42px]">Turn one video into a local voice.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Upload your video, choose the audience, and manage the complete localization workflow in one place.</p></div>
          <div className="flex items-center gap-2 rounded-xl border border-[#d9dfbb] bg-[#f7fadf] px-4 py-3 text-xs font-bold text-[#5e6b12]"><Languages size={17} /> 12 Indian languages · one workflow</div>
        </div>

        {(error || sessionError) && <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800"><AlertCircle className="mt-0.5 shrink-0" size={19} /><span>{error || sessionError}</span><button type="button" className="ml-auto" onClick={() => setError(null)} aria-label="Dismiss"><X size={17} /></button></div>}

        {!isComplete && (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] xl:gap-5">
            <section className="surface min-w-0 p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Step 1</p><h2 className="mt-1 text-xl font-black">Source video</h2></div>{(file || youtubeVideo) && !isSubmitting && !activeJob && <button type="button" className="text-xs font-black text-cobalt" onClick={resetFile}>Replace</button>}</div>

              <div className="mt-4 grid grid-cols-2 rounded-xl bg-cloud p-1">
                <button type="button" disabled={isSubmitting} onClick={() => changeSourceKind("upload")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${sourceKind === "upload" ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}><UploadCloud size={15} className="mr-2 inline" />Upload file</button>
                <button type="button" disabled={isSubmitting} onClick={() => changeSourceKind("youtube")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${sourceKind === "youtube" ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}><FileVideo2 size={15} className="mr-2 inline" />YouTube link</button>
              </div>

              {sourceKind === "youtube" ? (
                <div className="mt-4">
                  {!youtubeVideo ? <div className="rounded-2xl border border-line bg-[#f7f9fc] p-5 sm:p-6">
                    <label htmlFor="youtube-url" className="grid gap-2 text-sm font-extrabold">YouTube video URL<input id="youtube-url" type="url" inputMode="url" autoComplete="url" placeholder="https://www.youtube.com/watch?v=..." value={youtubeUrl} onChange={(event) => setYoutubeUrl(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void inspectYoutube()} disabled={isInspectingYoutube || isSubmitting} className="select-field font-medium" /></label>
                    <button type="button" onClick={() => void inspectYoutube()} disabled={!youtubeUrl.trim() || isInspectingYoutube || isSubmitting} className="button-dark mt-4 w-full justify-center disabled:opacity-50">{isInspectingYoutube ? <LoaderCircle size={17} className="animate-spin" /> : <FileVideo2 size={17} />} {isInspectingYoutube ? "Checking video…" : "Use this video"}</button>
                    <p className="mt-3 text-xs leading-5 text-slate-500">Public videos up to 50 MB are supported. The video will be fetched when you create the dub.</p>
                  </div> : <div className="overflow-hidden rounded-2xl border border-line bg-ink">
                    <iframe title={`YouTube preview: ${youtubeVideo.title}`} src={`https://www.youtube-nocookie.com/embed/${youtubeVideo.videoId}`} className="aspect-video w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                    <div className="flex items-center gap-3 p-4 text-white"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10"><FileVideo2 size={19} /></span><div className="min-w-0"><p className="truncate text-sm font-bold">{youtubeVideo.title}</p><p className="mt-0.5 text-xs text-white/55">YouTube video · {formatDuration(youtubeVideo.durationSec)}</p></div></div>
                  </div>}
                </div>
              ) : !file ? (
                <div
                  className={`mt-4 grid min-h-[280px] cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-6 text-center transition sm:min-h-[310px] ${dragging ? "border-cobalt bg-[#eef0ff]" : "border-[#cfd6e1] bg-[#f7f9fc] hover:border-cobalt hover:bg-[#f2f4ff]"}`}
                  onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
                  onDragOver={(event) => event.preventDefault()}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && inputRef.current?.click()}
                >
                  <div><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-cobalt shadow-sm"><UploadCloud size={26} /></span><p className="mt-5 text-base font-black">Drop your video here</p><p className="mt-1.5 text-sm text-slate-500">or click to browse from your computer</p><span className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-500">MP4, MOV or WebM · up to 50 MB</span></div>
                </div>
              ) : (
                <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-ink">
                  <video
                    src={previewUrl || undefined}
                    controls
                    preload="metadata"
                    className="aspect-video w-full bg-black object-contain"
                    onLoadedMetadata={(event) => setDurationSec(Math.ceil(event.currentTarget.duration || 0))}
                    onError={() => setError("This video could not be previewed. Try an MP4 encoded with H.264.")}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-white"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10"><FileVideo2 size={19} /></span><div className="min-w-0"><p className="truncate text-sm font-bold">{file.name}</p><p className="mt-0.5 text-xs text-white/45">{formatBytes(file.size)} {durationSec > 0 && `· ${formatDuration(durationSec)}`}</p></div></div><span className="rounded-full bg-lime px-3 py-1.5 text-xs font-black text-ink">Ready</span></div>
                </div>
              )}
              <input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" className="hidden" onChange={(event) => chooseFile(event.target.files?.[0])} />
            </section>

            <section className="surface min-w-0 p-5 sm:p-6">
              <div><p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Step 2</p><h2 className="mt-1 text-xl font-black">Language & voice</h2></div>
              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-extrabold"><span className="flex items-center gap-2"><Languages size={16} className="text-cobalt" /> Source language</span><select className="select-field" value={sourceLanguage} onChange={(event) => setSourceLanguage(event.target.value)} disabled={isSubmitting}><option value="auto">Detect automatically</option>{languages.map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select><span className="text-xs font-medium leading-5 text-slate-500">Recommended when the source language is unknown or mixed.</span></label>
                <label className="grid gap-2 text-sm font-extrabold"><span className="flex items-center gap-2"><WandSparkles size={16} className="text-cobalt" /> Target language</span><select className="select-field" value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)} disabled={isSubmitting}>{languages.filter(([code]) => code !== "en-IN" && (sourceLanguage === "auto" || code !== sourceLanguage)).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>

                <fieldset disabled={isSubmitting}>
                  <legend className="mb-3 flex items-center gap-2 text-sm font-extrabold"><Mic2 size={16} className="text-cobalt" /> Voice & delivery</legend>
                  <div className="grid gap-2">
                    {[
                      ["clone", "Preserve original voice", "Clones each speaker and auto-detects speaker count"],
                      ["male", "Professional male", "Manan · clear and professional"],
                      ["female", "Professional female", "Kavya · polished and articulate"],
                    ].map(([value, label, detail]) => <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition ${voiceMode === value ? "border-cobalt bg-[#f1f3ff]" : "border-line bg-white hover:border-slate-400"}`}><input type="radio" name="voice" value={value} checked={voiceMode === value} onChange={(event) => setVoiceMode(event.target.value)} className="h-4 w-4 shrink-0 accent-cobalt" /><span className="min-w-0 flex-1"><span className="block text-sm font-black">{label}</span><span className="mt-0.5 block truncate text-xs font-medium text-slate-500 sm:whitespace-normal">{detail}</span></span>{voiceMode === value && <Check size={17} className="shrink-0 text-cobalt" />}</label>)}
                  </div>
                </fieldset>
              </div>

              <div className="mt-5 rounded-2xl bg-ink p-4 text-white">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold text-white/50">Estimated cost</p><p className="mt-1 text-2xl font-black">{estimate ? estimate.requiredCredits : "—"} credits</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-lime"><CircleDollarSign size={20} /></span></div>
                <div className="my-4 h-px bg-white/10" />
                <div className="flex items-center justify-between text-xs font-semibold text-white/55"><span>{durationSec ? `${formatDuration(durationSec)} · rounded to ${Math.ceil(durationSec / 60)} min` : "Add a video to calculate"}</span><span>₹{estimate?.requiredCredits ?? "—"}</span></div>
              </div>

              {!estimate?.hasSufficientCredits && estimate && <button type="button" className="mt-4 w-full rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm font-black text-amber-800" onClick={() => setShowTopUp(true)}>You need {estimate.requiredCredits - credits} more credits · Add credits</button>}
              <button type="button" className="button-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-45" disabled={!canSubmit} onClick={startDubbing}>Create dub <ArrowRight size={18} /></button>
              <p className="mt-2.5 text-center text-[11px] font-semibold leading-5 text-slate-500">Automatic credit protection is included.</p>
            </section>
          </div>
        )}

        {(isSubmitting || activeJob) && !isComplete && (
          <section className="surface mt-5 overflow-hidden">
            <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
              <div className="bg-ink p-7 text-white sm:p-10">
                {isFailed ? <span className="grid h-14 w-14 place-items-center rounded-2xl bg-red-400/15 text-red-300"><AlertCircle size={26} /></span> : <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lime text-ink"><LoaderCircle size={26} className="animate-spin" /></span>}
                <p className="mt-8 text-xs font-black uppercase tracking-[0.15em] text-white/40">{isFailed ? "Project paused" : "Dubbing in progress"}</p>
                <h2 className="mt-2 text-3xl font-extrabold leading-tight">{isFailed ? "We couldn’t finish this dub." : progressLabel}</h2>
                <p className="mt-4 max-w-md text-sm leading-7 text-white/55">{isFailed ? `${activeJob?.errorMessage || "The processing job failed."} ${activeJob?.refunded ? "Your credits were returned." : ""}` : "Resonance is translating the dialogue, generating the new voice track, and preparing your final video."}</p>
                {isFailed && <button type="button" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-ink" onClick={startAnother}><RotateCcw size={17} /> Try another video</button>}
              </div>
              <div className="p-7 sm:p-10">
                <div className="flex items-end justify-between"><span className="text-sm font-extrabold">Overall progress</span><span className="text-3xl font-extrabold tracking-[0.01em]">{Math.round(progress)}%</span></div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-cloud"><div className={`h-full rounded-full transition-all duration-700 ${isFailed ? "bg-red-400" : "bg-cobalt"}`} style={{ width: `${Math.max(2, progress)}%` }} /></div>
                <div className="mt-8 grid gap-2">
                  {stages.map(([label, threshold], index) => {
                    const done = progress >= threshold;
                    const current = !done && progress >= (stages[index - 1]?.[1] || 0);
                    return <div key={label} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${current && !isFailed ? "bg-[#f0f2ff]" : ""}`}><span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-black ${done ? "bg-cobalt text-white" : current && !isFailed ? "bg-lime text-ink" : "bg-cloud text-slate-400"}`}>{done ? <Check size={14} /> : index + 1}</span><span className={`text-sm font-bold ${done || current ? "text-ink" : "text-slate-400"}`}>{label}</span>{current && !isFailed && <LoaderCircle size={15} className="ml-auto animate-spin text-cobalt" />}</div>;
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {isComplete && activeJob && (
          <section className="surface overflow-hidden">
            <div className="flex flex-col justify-between gap-5 border-b border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8"><div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime"><CheckCircle2 size={23} /></span><div><p className="text-xs font-black uppercase tracking-[0.14em] text-[#718112]">Dub complete</p><h2 className="mt-1 text-2xl font-extrabold leading-snug">Ready for {languageName(activeJob.targetLanguage)} audiences</h2></div></div><div className="flex flex-wrap gap-2"><button type="button" className="button-secondary min-h-11" onClick={startAnother}><RotateCcw size={17} /> New project</button><a href={activeJob.outputUrl || "#"} target="_blank" rel="noreferrer" download className="button-primary min-h-11"><Download size={17} /> Download MP4</a></div></div>
            <div className="grid gap-5 p-5 sm:p-8 lg:grid-cols-2">
              <article><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-black">Original</h3><span className="text-xs font-semibold text-slate-500">{languageName(activeJob.sourceLanguage)}</span></div><video src={previewUrl || undefined} controls className="aspect-video w-full rounded-2xl bg-black object-contain" /></article>
              <article><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-black">Dubbed</h3><span className="text-xs font-semibold text-slate-500">{languageName(activeJob.targetLanguage)}</span></div><video src={activeJob.outputUrl || undefined} controls className="aspect-video w-full rounded-2xl bg-black object-contain" /></article>
            </div>
            <div className="grid gap-3 border-t border-line bg-[#f8f9f5] p-5 sm:grid-cols-3 sm:p-8">
              <div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-slate-500">Duration</p><p className="mt-1 text-lg font-black">{formatDuration(activeJob.durationSec)}</p></div>
              <div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-slate-500">Credits used</p><p className="mt-1 text-lg font-black">{activeJob.creditsCharged}</p></div>
              <div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-slate-500">Voice mode</p><p className="mt-1 text-lg font-black capitalize">{activeJob.voiceMode === "clone" ? "Preserved" : activeJob.voiceMode}</p></div>
            </div>
          </section>
        )}

        <div className="mt-5 min-w-0">
          <section className="min-w-0 overflow-hidden rounded-3xl border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.12em] text-slate-400">Recent projects</p><h2 className="mt-1 text-lg font-extrabold">Dubbing activity</h2></div><Gauge size={20} className="shrink-0 text-cobalt" /></div><div className="mt-4 grid min-w-0 gap-2">{jobs.length ? jobs.slice(0, 4).map((job) => <button type="button" key={job.id} onClick={() => { if (job.status === "COMPLETED" || job.status === "FAILED" || !activeJob) setActiveJob(job); }} className="flex min-w-0 w-full items-center gap-3 overflow-hidden rounded-xl border border-line p-3.5 text-left hover:bg-cloud"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${job.status === "COMPLETED" ? "bg-green-500" : job.status === "FAILED" ? "bg-red-400" : "bg-amber-400"}`} /><span className="min-w-0 flex-1 overflow-hidden"><span className="block max-w-full truncate text-sm font-black">{job.fileName}</span><span className="mt-1 block truncate text-xs font-semibold text-slate-500">{languageName(job.sourceLanguage)} → {languageName(job.targetLanguage)} · {job.creditsCharged} credits</span></span><span className="hidden shrink-0 text-[10px] font-black uppercase tracking-wide text-slate-400 sm:block">{job.status.toLowerCase()}</span></button>) : <div className="rounded-xl bg-cloud p-5 text-center text-sm font-semibold text-slate-500">Your active and completed projects will appear here.</div>}</div></section>
        </div>
      </main>
      {showTopUp && <TopUpModal onClose={() => setShowTopUp(false)} onAdded={(balance) => { setCredits(balance); setShowTopUp(false); void loadAccount(); }} />}
    </div>
  );
}
