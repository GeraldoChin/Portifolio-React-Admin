CREATE TABLE "ProjectCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProjectCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProjectCategory_name_key" ON "ProjectCategory"("name");

INSERT INTO "ProjectCategory" ("id", "name", "sortOrder", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, categories."category", ROW_NUMBER() OVER (ORDER BY categories."category") - 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "category" FROM "Project") AS categories;

ALTER TABLE "Project" ADD COLUMN "featuredOrder" INTEGER NOT NULL DEFAULT 0;

UPDATE "Project" SET "featured" = TRUE, "featuredOrder" = 0 WHERE "title" = 'Mobile App';
UPDATE "Project" SET "featured" = TRUE, "featuredOrder" = 1 WHERE "title" = 'E-commerce Store';
UPDATE "Project" SET "featured" = TRUE, "featuredOrder" = 2 WHERE "title" = 'Admin Dashboard';
UPDATE "Project" SET "featured" = TRUE, "featuredOrder" = 3 WHERE "title" = 'SEO Audit';

ALTER TABLE "Project"
ADD CONSTRAINT "Project_category_fkey"
FOREIGN KEY ("category") REFERENCES "ProjectCategory"("name")
ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "Project_featured_featuredOrder_idx" ON "Project"("featured", "featuredOrder");

