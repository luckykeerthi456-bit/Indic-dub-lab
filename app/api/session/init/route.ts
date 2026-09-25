import { NextResponse } from "next/server";
import { env } from "@/lib/config";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUid } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await requireAuthenticatedUid(request);
    const existing = await prisma.session.findUnique({ where: { userId } });
    if (existing) {
      return NextResponse.json({ sessionId: existing.id, creditBalance: existing.credits, isNew: false });
    }

    let session;
    try {
      session = await prisma.$transaction(async (tx) => {
        const created = await tx.session.create({
          data: { userId, credits: env.initialGuestCredits, initialGrant: env.initialGuestCredits },
        });
        await tx.creditLog.create({
          data: { sessionId: created.id, amount: env.initialGuestCredits, description: "Welcome credit grant" },
        });
        return created;
      });
    } catch (error) {
      // React Strict Mode or parallel requests can initialize the same UID
      // together; the unique userId constraint guarantees one session.
      const concurrentlyCreated = await prisma.session.findUnique({ where: { userId } });
      if (!concurrentlyCreated) throw error;
      return NextResponse.json({ sessionId: concurrentlyCreated.id, creditBalance: concurrentlyCreated.credits, isNew: false });
    }

    return NextResponse.json(
      { sessionId: session.id, creditBalance: session.credits, isNew: true },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
