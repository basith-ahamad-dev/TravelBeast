-- Package facts follow one fixed list: duration, travellers, accommodation, vehicle, travel support, start/end, internet, medical, other.
ALTER TABLE "TourPackage" DROP COLUMN "roomSharing";
ALTER TABLE "TourPackage" DROP COLUMN "hotelInfo";
ALTER TABLE "TourPackage" DROP COLUMN "mealPlan";
ALTER TABLE "TourPackage" DROP COLUMN "tourType";
ALTER TABLE "TourPackage" DROP COLUMN "startLocation";
ALTER TABLE "TourPackage" DROP COLUMN "endLocation";
ALTER TABLE "TourPackage" DROP COLUMN "languages";
ALTER TABLE "TourPackage" ADD COLUMN "travelSupport" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourPackage" ADD COLUMN "startEnd" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourPackage" ADD COLUMN "internet" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourPackage" ADD COLUMN "medical" TEXT NOT NULL DEFAULT '';
ALTER TABLE "TourPackage" ADD COLUMN "other" TEXT NOT NULL DEFAULT '';
