import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { env } from "@/lib/config";
import { AppError } from "@/lib/http";

const execFileAsync = promisify(execFile);

export async function withTempVideo<T>(
  file: File,
  callback: (inputPath: string, dir: string) => Promise<T>,
) {
  const dir = await mkdtemp(path.join(tmpdir(), "vocalis-"));
  const extension = path.extname(file.name).toLowerCase() || ".mp4";
  const inputPath = path.join(dir, `source${extension}`);
  try {
    await writeFile(inputPath, Buffer.from(await file.arrayBuffer()));
    return await callback(inputPath, dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function probeDuration(inputPath: string) {
  try {
    const { stdout } = await execFileAsync(
      env.ffprobePath,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        inputPath,
      ],
      { timeout: 30_000 },
    );
    const duration = Number(stdout.trim());
    if (!Number.isFinite(duration) || duration < 1) {
      throw new Error("No valid duration was found");
    }
    return Math.ceil(duration);
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    throw new AppError(
      missing
        ? "ffprobe is not installed or FFPROBE_PATH is incorrect."
        : "The video could not be read. Check that it is a valid MP4, MOV, or WebM file.",
      422,
      missing ? "FFPROBE_UNAVAILABLE" : "INVALID_MEDIA",
    );
  }
}

export async function extractDetectionClip(inputPath: string, dir: string) {
  const outputPath = path.join(dir, "language-sample.wav");
  try {
    await execFileAsync(
      env.ffmpegPath,
      [
        "-y",
        "-i",
        inputPath,
        "-t",
        "25",
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        outputPath,
      ],
      { timeout: 60_000, maxBuffer: 2 * 1024 * 1024 },
    );
    return await readFile(outputPath);
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
    throw new AppError(
      missing
        ? "ffmpeg is not installed or FFMPEG_PATH is incorrect."
        : "Audio could not be extracted for automatic language detection.",
      422,
      missing ? "FFMPEG_UNAVAILABLE" : "AUDIO_EXTRACTION_FAILED",
    );
  }
}
