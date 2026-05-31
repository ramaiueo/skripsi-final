-- CreateTable
CREATE TABLE IF NOT EXISTS "public"."Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Category_name_key" ON "public"."Category"("name");

-- Convert Product.category from enum array to text array
ALTER TABLE "public"."Product"
ALTER COLUMN "category" TYPE TEXT[] USING ("category"::text[]);

-- Seed default categories
INSERT INTO "public"."Category" ("id", "name", "label", "createdAt") VALUES
    ('cat_clothing', 'CLOTHING', 'Pakaian', CURRENT_TIMESTAMP),
    ('cat_food', 'FOOD', 'Makanan', CURRENT_TIMESTAMP),
    ('cat_beverage', 'BEVERAGE', 'Minuman', CURRENT_TIMESTAMP),
    ('cat_electronic', 'ELECTRONIC', 'Elektronik', CURRENT_TIMESTAMP),
    ('cat_shoes', 'SHOES', 'Sepatu', CURRENT_TIMESTAMP),
    ('cat_sandals', 'SANDALS', 'Sandal', CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;

DROP TYPE IF EXISTS "public"."ProductCategory";
