import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { env } from "@/lib/config";
import { AppError } from "@/lib/http";

const execFileAsync = promisify(execFile);
const MAX_BYTES = env.uploadLimitBytes;

function youtubeVideoId(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AppError("Enter a valid YouTube video link.", 422, "INVALID_YOUTUBE_URL");
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (url.protocol !== "https:" || !["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) {
    throw new AppError("Use a link from youtube.com or youtu.be.", 422, "INVALID_YOUTUBE_URL");
  }
  const id = host === "youtu.be"
    ? url.pathname.split("/").filter(Boolean)[0]
    : url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)?.[1];
  if (!id || !/^[\w-]{11}$/.test(id)) {
    throw new AppError("That link does not contain a supported YouTube video.", 422, "INVALID_YOUTUBE_URL");
  }
  return `https://www.youtube.com/watch?v=${id}`;
}

async function runYtDlp(args: string[], timeout: number) {
  try {
    return await execFileAsync(env.ytDlpPath, args, { timeout, maxBuffer: 4 * 1024 * 1024, windowsHide: true });
  } catch (error) {
    const err = error as NodeJS.ErrnoException & { stderr?: string };
    const missing = err.code === "ENOENT";
    const stderr = err.stderr?.trim() || "";
    const forbidden = /HTTP Error 403|403 Forbidden/i.test(stderr);
    const noFormats = /Requested format is not available|No video formats found/i.test(stderr);
    throw new AppError(
      missing
        ? "yt-dlp is not installed or YTDLP_PATH is incorrect. Install yt-dlp and restart the app."
        : forbidden
          ? "YouTube rejected the video download (HTTP 403). Update yt-dlp, then install and configure a YouTube PO Token provider for yt-dlp. YouTube may still block videos that require sign-in or additional verification."
          : noFormats
            ? "yt-dlp could not find a downloadable format for this video. Update yt-dlp and configure a YouTube PO Token provider; some videos or playback formats may require YouTube verification."
          : (stderr.split("\n").pop() || "YouTube could not provide this video. Check that it is public and try again."),
      missing ? 503 : 422,
      missing ? "YTDLP_UNAVAILABLE" : forbidden ? "YOUTUBE_FORBIDDEN" : noFormats ? "YOUTUBE_FORMAT_UNAVAILABLE" : "YOUTUBE_FETCH_FAILED",
    );
  }
}

export async function inspectYouTubeVideo(value: string) {
  const url = youtubeVideoId(value);
  const { stdout } = await runYtDlp(["--no-warnings", "--no-playlist", "--skip-download", "--dump-single-json", url], 45_000);
  let info: { id?: string; title?: string; duration?: number; webpage_url?: string };
  try {
    info = JSON.parse(stdout);
  } catch {
    throw new AppError("YouTube returned unreadable video details.", 422, "YOUTUBE_METADATA_FAILED");
  }
  if (!Number.isFinite(info.duration) || Number(info.duration) < 1) {
    throw new AppError("This YouTube video does not have a usable duration.", 422, "YOUTUBE_DURATION_UNAVAILABLE");
  }
  return { url, videoId: info.id || new URL(url).searchParams.get("v")!, title: info.title || "YouTube video", durationSec: Math.ceil(Number(info.duration)) };
}

export async function downloadYouTubeVideo(value: string) {
  const { url, videoId, title, durationSec } = await inspectYouTubeVideo(value);
  const dir = await mkdtemp(path.join(tmpdir(), "resonance-youtube-"));
  const output = path.join(dir, "source.%(ext)s");
  try {
    await runYtDlp([
      "--no-warnings", "--no-playlist", "--no-part", "--restrict-filenames",
      "--max-filesize", `${Math.floor(MAX_BYTES / 1024 / 1024)}M`,
      "-f", "bv*+ba/b",
      "--merge-output-format", "mp4",
      "-o", output,
      url,
    ], 180_000);
    const files = await readdir(dir);
    const filename = files.find((name) => /^source\.(mp4|mov|webm)$/i.test(name));
    if (!filename) throw new AppError("YouTube did not provide a supported video file.", 422, "YOUTUBE_FORMAT_UNSUPPORTED");
    const filePath = path.join(dir, filename);
    const details = await stat(filePath);
    if (details.size <= 0) throw new AppError("The downloaded video is empty.", 422, "EMPTY_FILE");
    if (details.size > MAX_BYTES) throw new AppError(`The local demo limit is ${Math.round(MAX_BYTES / 1024 / 1024)} MB.`, 413, "FILE_TOO_LARGE");
    const safeTitle = title.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").slice(0, 150) || "youtube-video";
    const file = new File([await readFile(filePath)], `${safeTitle}.${path.extname(filename).slice(1)}`, { type: filename.endsWith("webm") ? "video/webm" : filename.endsWith("mov") ? "video/quicktime" : "video/mp4" });
    return { dir, file, durationSec, videoId };
  } catch (error) {
    await rm(dir, { recursive: true, force: true });
    throw error;
  }
}

export async function cleanupDownloadedVideo(dir: string) {
  await rm(dir, { recursive: true, force: true });
}
