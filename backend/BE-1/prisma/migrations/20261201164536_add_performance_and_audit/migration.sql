-- CreateEnum
CREATE TYPE "ScoreStatus" AS ENUM ('DRAFT', 'FINALIZED', 'UNDER_REVIEW', 'CORRECTED');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('USER_CREATED', 'USER_UPDATED', 'USER_DEACTIVATED', 'LOGIN', 'LOGOUT', 'TASK_CREATED', 'TASK_ASSIGNED', 'TASK_UPDATED', 'TASK_SUBMITTED', 'TASK_REVIEWED', 'SCORE_GENERATED', 'SCORE_CORRECTED', 'JD_UPDATED', 'KRA_UPDATED', 'PERMISSION_CHANGED');

-- CreateEnum
CREATE TYPE "AuditEntity" AS ENUM ('USER', 'DEPARTMENT', 'TASK', 'SUBMISSION', 'PERFORMANCE_SCORE', 'JD', 'KRA', 'SYSTEM');

-- CreateTable
CREATE TABLE "PerformanceScore" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "generatedById" TEXT,
    "totalScore" DOUBLE PRECISION NOT NULL,
    "timeScore" DOUBLE PRECISION,
    "accuracyScore" DOUBLE PRECISION,
    "efficiencyScore" DOUBLE PRECISION,
    "hoursScore" DOUBLE PRECISION,
    "timeWeight" DOUBLE PRECISION NOT NULL DEFAULT 35,
    "accuracyWeight" DOUBLE PRECISION NOT NULL DEFAULT 25,
    "efficiencyWeight" DOUBLE PRECISION NOT NULL DEFAULT 30,
    "hoursWeight" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "sampleSize" INTEGER NOT NULL DEFAULT 0,
    "status" "ScoreStatus" NOT NULL DEFAULT 'DRAFT',
    "breakdown" JSONB,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerformanceScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" "AuditAction" NOT NULL,
    "entity" "AuditEntity" NOT NULL,
    "entityId" TEXT,
    "description" TEXT,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PerformanceScore_userId_idx" ON "PerformanceScore"("userId");

-- CreateIndex
CREATE INDEX "PerformanceScore_status_idx" ON "PerformanceScore"("status");

-- CreateIndex
CREATE INDEX "PerformanceScore_periodStart_periodEnd_idx" ON "PerformanceScore"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_idx" ON "AuditLog"("actorId");

-- CreateIndex
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

-- CreateIndex
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "PerformanceScore" ADD CONSTRAINT "PerformanceScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerformanceScore" ADD CONSTRAINT "PerformanceScore_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
