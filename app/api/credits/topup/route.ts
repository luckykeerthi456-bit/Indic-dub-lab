import { NextResponse } from "next/server";
import { TOP_UP_AMOUNTS } from "@/lib/config";
import { AppError, jsonError, readJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUid } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await requireAuthenticatedUid(request);
    const { sessionId, amount } = await readJson<{ sessionId?: string; amount?: number }>(request);
    if (!sessionId) throw new AppError("A guest session is required.", 400, "SESSION_REQUIRED");
    if (!TOP_UP_AMOUNTS.includes(amount as (typeof TOP_UP_AMOUNTS)[number])) {
      throw new AppError("Choose a supported credit pack.", 422, "INVALID_TOPUP");
    }

    const session = await prisma.$transaction(async (tx) => {
      const result = await tx.session.updateMany({
        where: { id: sessionId, userId },
        data: { credits: { increment: Number(amount) } },
      });
      if (result.count === 0) return null;
      await tx.creditLog.create({
        data: {
          sessionId,
          amount: Number(amount),
          description: `Credit top-up · ₹${Number(amount).toLocaleString("en-IN")}`,
        },
      });
      return tx.session.findUnique({ where: { id: sessionId } });
    });

    if (!session) throw new AppError("Guest session not found.", 404, "SESSION_NOT_FOUND");
    return NextResponse.json({
      creditBalance: session.credits,
      addedCredits: amount,
      mock: true,
    });
  } catch (error) {
    return jsonError(error);
  }
}
