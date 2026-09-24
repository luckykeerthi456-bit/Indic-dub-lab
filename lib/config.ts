export const PRODUCT_CREDITS_PER_MINUTE = 100;
export const TOP_UP_AMOUNTS = [100, 500, 1000] as const;

function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  initialGuestCredits: positiveInteger(process.env.INITIAL_GUEST_CREDITS, 100),
  uploadLimitBytes:
    positiveInteger(process.env.DEMO_UPLOAD_LIMIT_MB, 50) * 1024 * 1024,
  sarvamBaseUrl:
    process.env.SARVAM_DUBBING_BASE_URL?.replace(/\/$/, "") ||
    "https://api.sarvam.ai/dubbing",
  sarvamApiKey: process.env.SARVAM_API_KEY,
  disableWatermark: process.env.SARVAM_DISABLE_WATERMARK === "true",
  ffmpegPath: process.env.FFMPEG_PATH || "ffmpeg",
  ffprobePath: process.env.FFPROBE_PATH || "ffprobe",
  ytDlpPath: process.env.YTDLP_PATH || "yt-dlp",
};

export const ACCEPTED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

export const ACCEPTED_EXTENSIONS = new Set(["mp4", "mov", "webm"]);

export const LANGUAGES = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "Hindi" },
  { code: "bn-IN", label: "Bengali" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "kn-IN", label: "Kannada" },
  { code: "ml-IN", label: "Malayalam" },
  { code: "mr-IN", label: "Marathi" },
  { code: "or-IN", label: "Odia" },
  { code: "pa-IN", label: "Punjabi" },
  { code: "ta-IN", label: "Tamil" },
  { code: "te-IN", label: "Telugu" },
  { code: "as-IN", label: "Assamese" },
] as const;

export const LANGUAGE_CODES = new Set(LANGUAGES.map((language) => language.code));
