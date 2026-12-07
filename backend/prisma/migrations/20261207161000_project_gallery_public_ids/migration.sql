ALTER TABLE "Project"
ADD COLUMN "galleryPublicIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "Project"
SET "galleryPublicIds" = ARRAY["imagePublicId"]
WHERE "imagePublicId" IS NOT NULL;
