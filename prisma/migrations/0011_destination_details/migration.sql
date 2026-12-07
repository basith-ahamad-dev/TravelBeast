-- Destination page details
ALTER TABLE "Destination" ADD COLUMN "location" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Destination" ADD COLUMN "history" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Destination" ADD COLUMN "bestTime" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Destination" ADD COLUMN "tips" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Destination" ADD COLUMN "attractions" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Destination" ADD COLUMN "activities" JSONB NOT NULL DEFAULT '[]';
