-- Existing sessions remain unowned until an administrator can verify their owner.
ALTER TABLE "Session" ADD COLUMN "userId" TEXT;

CREATE UNIQUE INDEX "Session_userId_key" ON "Session"("userId");
