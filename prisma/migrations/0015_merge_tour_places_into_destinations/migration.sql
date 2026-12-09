-- Merges "Tour places" (TourDestination) into Destination so there is one list of places.
-- Destination gains map coordinates; TourStop now points at Destination; TourDestination is dropped.

ALTER TABLE "Destination" ADD COLUMN "lat" REAL;
ALTER TABLE "Destination" ADD COLUMN "lng" REAL;

-- Coordinates for places that exist in both tables (matched by slug).
UPDATE "Destination" SET
  "lat" = (SELECT t."lat" FROM "TourDestination" t WHERE t."slug" = "Destination"."slug"),
  "lng" = (SELECT t."lng" FROM "TourDestination" t WHERE t."slug" = "Destination"."slug")
WHERE "slug" IN (SELECT "slug" FROM "TourDestination");

-- "Bentota" only existed as a tour place; the Destination list already has "Beruwala & Bentota".
UPDATE "Destination" SET
  "lat" = (SELECT t."lat" FROM "TourDestination" t WHERE t."slug" = 'bentota'),
  "lng" = (SELECT t."lng" FROM "TourDestination" t WHERE t."slug" = 'bentota')
WHERE "slug" = 'beruwala-bentota' AND EXISTS (SELECT 1 FROM "TourDestination" WHERE "slug" = 'bentota');

-- "Polonnaruwa" only existed as a tour place, so it becomes a destination.
INSERT INTO "Destination" ("id", "name", "slug", "country", "shortDescription", "description", "location", "history", "bestTime", "tips",
  "attractions", "activities", "coverUrl", "published", "featured", "sortOrder", "createdAt", "updatedAt", "lat", "lng")
SELECT 'cm' || lower(hex(randomblob(11))), t."name", t."slug", t."location", t."intro", '', t."location", t."history", t."bestTime", t."tips",
  t."attractions", t."activities", t."imageUrl", 1, 0, 0,
  strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), t."lat", t."lng"
FROM "TourDestination" t
WHERE t."slug" = 'polonnaruwa' AND NOT EXISTS (SELECT 1 FROM "Destination" d WHERE d."slug" = 'polonnaruwa');

-- Re-point TourStop at Destination (matched by slug; Bentota maps to Beruwala & Bentota).
CREATE TABLE "TourStop_new" (
    "tourId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("tourId", "destinationId"),
    CONSTRAINT "TourStop_tourId_fkey" FOREIGN KEY ("tourId") REFERENCES "TourPackage" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TourStop_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

INSERT OR IGNORE INTO "TourStop_new" ("tourId", "destinationId", "sortOrder")
SELECT s."tourId", d."id", s."sortOrder"
FROM "TourStop" s
JOIN "TourDestination" t ON t."id" = s."destinationId"
JOIN "Destination" d ON d."slug" = CASE WHEN t."slug" = 'bentota' THEN 'beruwala-bentota' ELSE t."slug" END;

DROP TABLE "TourStop";
ALTER TABLE "TourStop_new" RENAME TO "TourStop";
DROP TABLE "TourDestination";
