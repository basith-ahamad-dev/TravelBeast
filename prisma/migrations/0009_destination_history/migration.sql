-- History, best time to visit and visitor tips for each tour destination.
ALTER TABLE "TourDestination" ADD COLUMN "history" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourDestination" ADD COLUMN "bestTime" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourDestination" ADD COLUMN "tips" TEXT NOT NULL DEFAULT '';
