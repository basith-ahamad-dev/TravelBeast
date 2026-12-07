-- Seasonal header animation: "auto" follows the visitor's calendar month, "off" hides it, or force one effect.
ALTER TABLE "WebsiteSettings" ADD COLUMN "seasonMode" TEXT NOT NULL DEFAULT 'auto';
