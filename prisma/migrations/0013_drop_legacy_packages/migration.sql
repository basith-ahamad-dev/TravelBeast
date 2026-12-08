-- Removes the unused legacy Package / PackageImage / Itinerary tables (tours live in TourPackage and friends)
-- and the packageId columns that pointed at them. Existing rows are copied across.
CREATE TABLE "tmp_ReviewImage" AS SELECT * FROM "ReviewImage";
DROP TABLE "ReviewImage";

CREATE TABLE "new_Review" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerName" TEXT NOT NULL,
    "location" TEXT,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "avatarPublicId" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'SITE',
    "sourceUrl" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "tourId" TEXT REFERENCES "TourPackage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Review" ("id","customerName","location","rating","text","avatarUrl","avatarPublicId","published","createdAt","updatedAt","source","sourceUrl","verified","tourId")
  SELECT "id","customerName","location","rating","text","avatarUrl","avatarPublicId","published","createdAt","updatedAt","source","sourceUrl","verified","tourId" FROM "Review";
DROP TABLE "Review";
ALTER TABLE "new_Review" RENAME TO "Review";
CREATE INDEX "Review_published_createdAt_idx" ON "Review"("published", "createdAt");

CREATE TABLE "ReviewImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reviewId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publicId" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReviewImage_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "ReviewImage" ("id","reviewId","url","publicId","width","height","bytes","createdAt")
  SELECT "id","reviewId","url","publicId","width","height","bytes","createdAt" FROM "tmp_ReviewImage";
DROP TABLE "tmp_ReviewImage";
CREATE INDEX "ReviewImage_reviewId_idx" ON "ReviewImage"("reviewId");

CREATE TABLE "new_GalleryImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "publicId" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "destinationId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GalleryImage_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_GalleryImage" ("id","title","description","url","publicId","width","height","bytes","featured","destinationId","createdAt")
  SELECT "id","title","description","url","publicId","width","height","bytes","featured","destinationId","createdAt" FROM "GalleryImage";
DROP TABLE "GalleryImage";
ALTER TABLE "new_GalleryImage" RENAME TO "GalleryImage";
CREATE INDEX "GalleryImage_destinationId_idx" ON "GalleryImage"("destinationId");
CREATE INDEX "GalleryImage_featured_idx" ON "GalleryImage"("featured");

CREATE TABLE "new_Inquiry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "reference" TEXT,
    "tourId" TEXT REFERENCES "TourPackage" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "details" JSONB
);
INSERT INTO "new_Inquiry" ("id","name","email","phone","message","status","createdAt","updatedAt","reference","tourId","details")
  SELECT "id","name","email","phone","message","status","createdAt","updatedAt","reference","tourId","details" FROM "Inquiry";
DROP TABLE "Inquiry";
ALTER TABLE "new_Inquiry" RENAME TO "Inquiry";
CREATE INDEX "Inquiry_status_createdAt_idx" ON "Inquiry"("status", "createdAt");
CREATE UNIQUE INDEX "Inquiry_reference_key" ON "Inquiry"("reference");

DROP TABLE "Itinerary";
DROP TABLE "PackageImage";
DROP TABLE "Package";
