import { NextResponse } from "next/server";
import { AppError, jsonError, readJson } from "@/lib/http";
import { inspectYouTubeVideo } from "@/lib/youtube";
import { creditsForDuration } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUid } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await requireAuthenticatedUid(request);
    const { url, sessionId } = await readJson<{ url?: string; sessionId?: string }>(request);
    if (!sessionId) throw new AppError("A guest session is required.", 400, "SESSION_REQUIRED");
    const session = await prisma.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new AppError("Guest session not found.", 404, "SESSION_NOT_FOUND");
    const video = await inspectYouTubeVideo(url || "");
    const requiredCredits = creditsForDuration(video.durationSec);
    return NextResponse.json({ ...video, requiredCredits, priceInr: requiredCredits, creditBalance: session.credits, hasSufficientCredits: session.credits >= requiredCredits });
  } catch (error) {
    return jsonError(error);
  }
}
