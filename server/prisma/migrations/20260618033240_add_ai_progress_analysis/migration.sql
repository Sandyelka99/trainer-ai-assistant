-- CreateTable
CREATE TABLE "AiProgressAnalysis" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "trendAnalysis" TEXT NOT NULL DEFAULT '',
    "bodyMetricNotes" TEXT NOT NULL DEFAULT '',
    "trainingConsistency" TEXT NOT NULL DEFAULT '',
    "riskNotes" TEXT NOT NULL DEFAULT '',
    "recommendationFocus" TEXT NOT NULL DEFAULT '',
    "recommendationMonitoring" TEXT NOT NULL DEFAULT '',
    "trainerNotes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'GENERATED',
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiProgressAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AiProgressAnalysis_memberId_generatedAt_idx" ON "AiProgressAnalysis"("memberId", "generatedAt");

-- CreateIndex
CREATE INDEX "AiProgressAnalysis_trainerId_idx" ON "AiProgressAnalysis"("trainerId");

-- CreateIndex
CREATE INDEX "AiProgressAnalysis_status_idx" ON "AiProgressAnalysis"("status");

-- AddForeignKey
ALTER TABLE "AiProgressAnalysis" ADD CONSTRAINT "AiProgressAnalysis_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiProgressAnalysis" ADD CONSTRAINT "AiProgressAnalysis_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
