import { PRODUCT_CREDITS_PER_MINUTE } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export function creditsForDuration(durationSec: number) {
  if (!Number.isFinite(durationSec) || durationSec <= 0) return 0;
  return Math.ceil(durationSec / 60) * PRODUCT_CREDITS_PER_MINUTE;
}

export async function refundJob(jobId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const job = await tx.dubbingJob.findUnique({ where: { id: jobId } });
    if (!job || job.refunded) return job;

    const guarded = await tx.dubbingJob.updateMany({
      where: { id: jobId, refunded: false },
      data: {
        refunded: true,
        status: "FAILED",
        errorMessage: reason,
        currentStep: "Credits returned",
      },
    });
    if (guarded.count === 0) return job;

    await tx.session.update({
      where: { id: job.sessionId },
      data: { credits: { increment: job.creditsCharged } },
    });
    await tx.creditLog.create({
      data: {
        sessionId: job.sessionId,
        jobId: job.id,
        amount: job.creditsCharged,
        description: `Refund for failed dub: ${job.fileName}`,
      },
    });

    return tx.dubbingJob.findUnique({ where: { id: jobId } });
  });
}
