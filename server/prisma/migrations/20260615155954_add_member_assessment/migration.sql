-- CreateTable
CREATE TABLE "MemberAssessment" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "currentWeightKg" DOUBLE PRECISION,
    "waistCm" DOUBLE PRECISION,
    "hipCm" DOUBLE PRECISION,
    "armCm" DOUBLE PRECISION,
    "thighCm" DOUBLE PRECISION,
    "chestCm" DOUBLE PRECISION,
    "dailyActivity" TEXT,
    "gymExperience" TEXT,
    "previousPersonalTrainer" BOOLEAN,
    "trainingFrequencyPerWeek" INTEGER,
    "injuryHistory" TEXT,
    "backPain" BOOLEAN,
    "kneePain" BOOLEAN,
    "jointPain" BOOLEAN,
    "medicalNotes" TEXT,
    "movementLimitations" TEXT,
    "likedExercises" TEXT,
    "dislikedExercises" TEXT,
    "availableEquipment" TEXT,
    "trainerNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MemberAssessment_memberId_key" ON "MemberAssessment"("memberId");

-- AddForeignKey
ALTER TABLE "MemberAssessment" ADD CONSTRAINT "MemberAssessment_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
