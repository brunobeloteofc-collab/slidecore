CREATE TABLE "AiUsage" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "day" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AiUsage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AiUsage_key_day_key" ON "AiUsage"("key", "day");
CREATE INDEX "AiUsage_day_idx" ON "AiUsage"("day");
