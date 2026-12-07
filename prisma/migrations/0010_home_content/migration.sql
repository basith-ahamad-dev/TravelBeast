-- Editable text of the home page sections (only changed values are stored).
ALTER TABLE "WebsiteSettings" ADD COLUMN "homeContent" JSONB NOT NULL DEFAULT '{}';
