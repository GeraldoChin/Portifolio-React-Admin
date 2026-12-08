ALTER TABLE "Project"
ADD COLUMN "categoryFeatured" BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX "Project_category_categoryFeatured_sortOrder_idx"
ON "Project"("category", "categoryFeatured", "sortOrder");
