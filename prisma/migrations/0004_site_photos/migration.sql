-- Admin-uploaded replacements for the fixed photos on the public site.
ALTER TABLE "WebsiteSettings" ADD COLUMN "sitePhotos" JSONB NOT NULL DEFAULT '{}';
