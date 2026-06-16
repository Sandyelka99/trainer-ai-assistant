-- CreateTable
CREATE TABLE "ai_profilings" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "inputSnapshot" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "summary" TEXT,
    "riskLevel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_profilings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_profilings_memberId_idx" ON "ai_profilings"("memberId");

-- AddForeignKey
ALTER TABLE "ai_profilings" ADD CONSTRAINT "ai_profilings_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
