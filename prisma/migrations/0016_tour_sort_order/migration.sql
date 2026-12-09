-- Admin-controlled display order for packages (tours). Backfilled from the previous public order.
ALTER TABLE "TourPackage" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
UPDATE "TourPackage" SET "sortOrder" = (
  SELECT COUNT(*) FROM "TourPackage" o
  WHERE o."popularity" > "TourPackage"."popularity"
     OR (o."popularity" = "TourPackage"."popularity" AND o."createdAt" < "TourPackage"."createdAt")
     OR (o."popularity" = "TourPackage"."popularity" AND o."createdAt" = "TourPackage"."createdAt" AND o."id" < "TourPackage"."id")
);
