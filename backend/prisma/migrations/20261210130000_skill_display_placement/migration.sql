ALTER TABLE "Skill"
ADD COLUMN "iconUrl" TEXT,
ADD COLUMN "placement" TEXT NOT NULL DEFAULT 'static';

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000001', 'React', 'FaReact', 50, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") = 'react');

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000002', 'HTML5', 'FaHtml5', 85, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") IN ('html', 'html5'));

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000003', 'CSS3', 'FaCss3Alt', 65, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") IN ('css', 'css3'));

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000004', 'TailwindCSS', 'SiTailwindcss', 85, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") IN ('tailwind', 'tailwindcss'));

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000005', 'JavaScript', 'SiJavascript', 40, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") IN ('javascript', 'js'));

INSERT INTO "Skill" ("id", "name", "icon", "percent", "sortOrder", "createdAt", "updatedAt", "iconUrl", "placement")
SELECT '45df89f4-74dc-4a11-b3d0-000000000006', 'Node.js', 'FaNodeJs', 40, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, 'static'
WHERE NOT EXISTS (SELECT 1 FROM "Skill" WHERE LOWER("name") IN ('node.js', 'nodejs'));

WITH project_technologies AS (
  SELECT
    CASE WHEN LEFT(BTRIM(technology.value), 1) = '{'
      THEN technology.value::jsonb ->> 'name'
      ELSE BTRIM(technology.value)
    END AS name,
    CASE WHEN LEFT(BTRIM(technology.value), 1) = '{'
      THEN NULLIF(technology.value::jsonb ->> 'iconUrl', '')
      ELSE NULL
    END AS "iconUrl"
  FROM "Project" AS project
  CROSS JOIN LATERAL UNNEST(project."techs") AS technology(value)
), unique_project_technologies AS (
  SELECT DISTINCT ON (LOWER(BTRIM(name))) BTRIM(name) AS name, "iconUrl"
  FROM project_technologies
  WHERE name IS NOT NULL AND BTRIM(name) <> ''
  ORDER BY LOWER(BTRIM(name)), ("iconUrl" IS NOT NULL) DESC
), missing_project_technologies AS (
  SELECT technology.name, technology."iconUrl"
  FROM unique_project_technologies AS technology
  WHERE NOT EXISTS (
    SELECT 1 FROM "Skill" AS skill WHERE LOWER(skill."name") = LOWER(technology.name)
  )
)
INSERT INTO "Skill" ("id", "name", "icon", "iconUrl", "percent", "sortOrder", "placement", "createdAt", "updatedAt")
SELECT
  MD5('portfolio-marquee:' || LOWER(technology.name))::UUID::TEXT,
  technology.name,
  'Code2',
  technology."iconUrl",
  0,
  100 + ROW_NUMBER() OVER (ORDER BY LOWER(technology.name))::INTEGER,
  'marquee',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM missing_project_technologies AS technology;
