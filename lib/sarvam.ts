import { env, LANGUAGE_CODES } from "@/lib/config";
import { AppError } from "@/lib/http";

type SarvamEnvelope<T> = { status: string; message?: string; data: T };

export type SarvamCreateData = {
  job_id: string;
  upload_url: string;
  processing_started: boolean;
  voice_cloning: boolean;
};

export type SarvamLiveData = {
  job_id: string;
  status: string;
  progress?: number;
  current_step?: string | null;
  current_step_label?: string | null;
  error_message?: string | null;
};

export type SarvamExport = {
  id: string;
  export_type: string;
  target_language: string;
  status: string;
  is_stale?: boolean;
  download_url?: string;
};

function apiKey() {
  if (!env.sarvamApiKey) {
    throw new AppError(
      "Sarvam is not configured. Add SARVAM_API_KEY to .env and restart the app.",
      503,
      "SARVAM_NOT_CONFIGURED",
    );
  }
  return env.sarvamApiKey;
}

function errorMessage(body: unknown, fallback: string) {
  if (typeof body !== "object" || body === null) return fallback;
  const record = body as Record<string, unknown>;
  if (typeof record.message === "string") return record.message;
  if (typeof record.error === "string") return record.error;
  if (typeof record.error === "object" && record.error) {
    const message = (record.error as Record<string, unknown>).message;
    if (typeof message === "string") return message;
  }
  return fallback;
}

async function sarvamRequest<T>(path: string, init: RequestInit = {}) {
  const retryable = new Set([408, 409, 429, 500, 502, 503, 504]);
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`${env.sarvamBaseUrl}${path}`, {
        ...init,
        headers: {
          "api-subscription-key": apiKey(),
          ...(init.body ? { "Content-Type": "application/json" } : {}),
          ...init.headers,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
      const body = (await response.json().catch(() => null)) as SarvamEnvelope<T> | null;
      if (response.ok && body?.data) return body.data;

      if (retryable.has(response.status) && attempt < 2) {
        const retryAfter = Number(response.headers.get("retry-after"));
        await new Promise((resolve) =>
          setTimeout(resolve, Number.isFinite(retryAfter) ? retryAfter * 1000 : 600 * 2 ** attempt),
        );
        continue;
      }

      throw new AppError(
        errorMessage(body, `Sarvam request failed with status ${response.status}.`),
        response.status === 403 ? 502 : 502,
        response.status === 403 ? "SARVAM_AUTH_FAILED" : "SARVAM_API_ERROR",
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      lastError = error;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 600 * 2 ** attempt));
        continue;
      }
    }
  }

  throw new AppError(
    lastError instanceof Error ? lastError.message : "Sarvam could not be reached.",
    502,
    "SARVAM_UNAVAILABLE",
  );
}

export async function detectLanguage(audio: Buffer) {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: "audio/wav" }), "sample.wav");
  form.append("model", "saaras:v3");
  form.append("language_code", "unknown");
  form.append("mode", "transcribe");

  const response = await fetch("https://api.sarvam.ai/speech-to-text", {
    method: "POST",
    headers: { "api-subscription-key": apiKey() },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  const body = (await response.json().catch(() => null)) as
    | { language_code?: string; error?: { message?: string } }
    | null;
  if (!response.ok) {
    throw new AppError(
      body?.error?.message || "Sarvam could not detect the source language.",
      502,
      "LANGUAGE_DETECTION_FAILED",
    );
  }

  // The STT REST API uses od-IN while the Dubbing API uses or-IN for Odia.
  const detected = body?.language_code === "od-IN" ? "or-IN" : body?.language_code;
  if (!detected || !LANGUAGE_CODES.has(detected as never)) {
    throw new AppError(
      "The detected language is not supported by Sarvam Dubbing. Choose it manually and retry.",
      422,
      "UNSUPPORTED_SOURCE_LANGUAGE",
    );
  }
  return detected;
}

export function createDubbingJob(input: {
  sourceLanguage: string;
  targetLanguage: string;
  fileName: string;
  voiceMode: string;
}) {
  const isClone = input.voiceMode === "clone";
  const voiceId = input.voiceMode === "female" ? "kavya" : "manan";
  return sarvamRequest<SarvamCreateData>("/jobs", {
    method: "POST",
    body: JSON.stringify({
      src_lang: input.sourceLanguage,
      target_langs: [input.targetLanguage],
      export_options: ["video"],
      voice_cloning: isClone,
      ...(isClone
        ? { num_speakers: -1 }
        : { num_speakers: 1, voice_id: voiceId, pace_preset: "normal" }),
      disable_watermark: env.disableWatermark,
      editor_flow: false,
      job_name: input.fileName.slice(0, 120),
    }),
  });
}

export async function uploadDubbingMedia(uploadUrl: string, file: File) {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "x-ms-blob-type": "BlockBlob",
    },
    body: Buffer.from(await file.arrayBuffer()),
    signal: AbortSignal.timeout(5 * 60_000),
  });
  if (!response.ok) {
    throw new AppError(
      response.status === 403
        ? "Sarvam's signed upload link expired. Please retry the upload."
        : "The video could not be uploaded to Sarvam.",
      502,
      "SARVAM_UPLOAD_FAILED",
    );
  }
}

export function startDubbingJob(remoteJobId: string) {
  return sarvamRequest<{ job_id: string; status: string }>(
    `/jobs/${encodeURIComponent(remoteJobId)}/start`,
    { method: "POST" },
  );
}

export function getDubbingStatus(remoteJobId: string) {
  return sarvamRequest<SarvamLiveData>(
    `/jobs/${encodeURIComponent(remoteJobId)}/live-status`,
  );
}

export async function getDubbingExports(remoteJobId: string) {
  const data = await sarvamRequest<{ exports?: SarvamExport[] }>(
    `/jobs/${encodeURIComponent(remoteJobId)}/export-status?limit=100`,
  );
  return data.exports || [];
}
