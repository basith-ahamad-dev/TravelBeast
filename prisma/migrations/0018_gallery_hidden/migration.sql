-- Lets admins hide a gallery image from the website without deleting it.
ALTER TABLE "GalleryImage" ADD COLUMN "hidden" BOOLEAN NOT NULL DEFAULT false;
