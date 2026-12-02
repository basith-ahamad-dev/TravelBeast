-- CreateTable
CREATE TABLE "TourCategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "TourDestination" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "intro" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "attractions" JSONB NOT NULL DEFAULT [],
    "activities" JSONB NOT NULL DEFAULT []
);

-- CreateTable
CREATE TABLE "TourPackage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "overview" TEXT NOT NULL DEFAULT '',
    "categoryId" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "durationNights" INTEGER NOT NULL,
    "minTravellers" INTEGER NOT NULL DEFAULT 2,
    "maxTravellers" INTEGER NOT NULL DEFAULT 6,
    "accommodation" TEXT NOT NULL DEFAULT '',
    "roomSharing" TEXT NOT NULL DEFAULT '',
    "hotelInfo" TEXT NOT NULL DEFAULT '',
    "transport" TEXT NOT NULL DEFAULT '',
    "mealPlan" TEXT NOT NULL DEFAULT '',
    "tourType" TEXT NOT NULL DEFAULT '',
    "startLocation" TEXT NOT NULL DEFAULT '',
    "endLocation" TEXT NOT NULL DEFAULT '',
    "languages" TEXT NOT NULL DEFAULT '',
    "coverUrl" TEXT,
    "coverAlt" TEXT,
    "childPercent" INTEGER NOT NULL DEFAULT 100,
    "accommodationOptions" JSONB NOT NULL DEFAULT [],
    "roomOptions" JSONB NOT NULL DEFAULT [],
    "extras" JSONB NOT NULL DEFAULT [],
    "pricingNotes" TEXT NOT NULL DEFAULT '',
    "popularity" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TourPackage_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "TourCategory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TourStop" (
    "tourId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("tourId", "destinationId"),
    CONSTRAINT "TourStop_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TourStop_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "TourDestination" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TourItineraryDay" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tourId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "destination" TEXT NOT NULL DEFAULT '',
    "activities" TEXT NOT NULL,
    "distance" TEXT NOT NULL DEFAULT '',
    "travelTime" TEXT NOT NULL DEFAULT '',
    "overnight" TEXT NOT NULL DEFAULT '',
    "meals" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT,
    CONSTRAINT "TourItineraryDay_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PackagePricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tourId" TEXT NOT NULL,
    "travellers" INTEGER NOT NULL,
    "pricePerPerson" INTEGER NOT NULL,
    CONSTRAINT "PackagePricing_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PackageInclusion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tourId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PackageInclusion_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PackageExclusion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tourId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PackageExclusion_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TourImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tourId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "TourImage_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Add columns in place. Rebuilding Review would cascade-delete its photos.
ALTER TABLE "Review" ADD COLUMN "tourId" TEXT REFERENCES "TourPackage" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Inquiry" ADD COLUMN "reference" TEXT;
ALTER TABLE "Inquiry" ADD COLUMN "tourId" TEXT REFERENCES "TourPackage" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Inquiry" ADD COLUMN "details" JSONB;
CREATE UNIQUE INDEX "Inquiry_reference_key" ON "Inquiry"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "TourCategory_slug_key" ON "TourCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TourDestination_slug_key" ON "TourDestination"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TourPackage_slug_key" ON "TourPackage"("slug");

-- CreateIndex
CREATE INDEX "TourPackage_published_idx" ON "TourPackage"("published");

-- CreateIndex
CREATE UNIQUE INDEX "TourItineraryDay_tourId_dayNumber_key" ON "TourItineraryDay"("tourId", "dayNumber");

-- CreateIndex
CREATE UNIQUE INDEX "PackagePricing_tourId_travellers_key" ON "PackagePricing"("tourId", "travellers");

