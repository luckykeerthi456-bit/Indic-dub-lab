-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "credits" INTEGER NOT NULL DEFAULT 100,
    "initialGrant" INTEGER NOT NULL DEFAULT 100,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CreditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "jobId" TEXT,
    "amount" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreditLog_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DubbingJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "remoteJobId" TEXT,
    "sessionId" TEXT NOT NULL,
    "sourceLanguage" TEXT NOT NULL,
    "targetLanguage" TEXT NOT NULL,
    "voiceMode" TEXT NOT NULL DEFAULT 'clone',
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "durationSec" INTEGER NOT NULL,
    "creditsCharged" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "currentStep" TEXT,
    "outputUrl" TEXT,
    "errorMessage" TEXT,
    "refunded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "completedAt" DATETIME,
    CONSTRAINT "DubbingJob_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "CreditLog_sessionId_createdAt_idx" ON "CreditLog"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "CreditLog_jobId_idx" ON "CreditLog"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "DubbingJob_remoteJobId_key" ON "DubbingJob"("remoteJobId");

-- CreateIndex
CREATE INDEX "DubbingJob_sessionId_createdAt_idx" ON "DubbingJob"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "DubbingJob_status_updatedAt_idx" ON "DubbingJob"("status", "updatedAt");

PRAGMA optimize;
