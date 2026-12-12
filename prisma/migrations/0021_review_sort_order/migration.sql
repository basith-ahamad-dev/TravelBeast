-- Admin-controlled display order for reviews. All start at 0, so they keep showing newest first until moved.
ALTER TABLE "Review" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
