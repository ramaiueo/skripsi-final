-- Return flow v2: granular statuses, QR verification history, replacement label

CREATE TYPE "ReturnResolution" AS ENUM ('REPLACE');
CREATE TYPE "ReturnHistoryAction" AS ENUM ('CREATED', 'APPROVED', 'REJECTED', 'REPLACEMENT_ISSUED');

ALTER TYPE "TrackStatus" ADD VALUE IF NOT EXISTS 'RETURN_REPLACEMENT_ISSUED';

CREATE TYPE "ReturnStatus_new" AS ENUM (
  'PENDING',
  'AWAITING_DISTRIBUTOR_CONFIRM',
  'AWAITING_FACTORY_APPROVAL',
  'COMPLETED',
  'REJECTED'
);

ALTER TABLE "ReturnRequest" ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "ReturnRequest" ALTER COLUMN "status" TYPE "ReturnStatus_new" USING (
  CASE "status"::text
    WHEN 'IN_TRANSIT_TO_AGENT' THEN 'PENDING'
    WHEN 'IN_TRANSIT_TO_DISTRIBUTOR' THEN 'AWAITING_DISTRIBUTOR_CONFIRM'
    WHEN 'IN_TRANSIT_TO_FACTORY' THEN 'AWAITING_FACTORY_APPROVAL'
    WHEN 'PENDING' THEN 'PENDING'
    WHEN 'COMPLETED' THEN 'COMPLETED'
    WHEN 'REJECTED' THEN 'REJECTED'
    ELSE 'PENDING'
  END::"ReturnStatus_new"
);

DROP TYPE "ReturnStatus";
ALTER TYPE "ReturnStatus_new" RENAME TO "ReturnStatus";
ALTER TABLE "ReturnRequest" ALTER COLUMN "status" SET DEFAULT 'PENDING';

ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "resolution" "ReturnResolution";
ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "replacementLabelId" TEXT;
ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "replacementInvoiceId" TEXT;

ALTER TABLE "ReturnHistory" ADD COLUMN IF NOT EXISTS "action" "ReturnHistoryAction";
ALTER TABLE "ReturnHistory" ADD COLUMN IF NOT EXISTS "scannedLabelId" TEXT;

UPDATE "ReturnHistory" SET "action" = 'CREATED'
WHERE "action" IS NULL
  AND ("notes" ILIKE '%Laporan return%' OR "notes" ILIKE '%laporan return%');

UPDATE "ReturnHistory" SET "action" = 'APPROVED'
WHERE "action" IS NULL;

ALTER TABLE "ReturnHistory" ALTER COLUMN "action" SET NOT NULL;

ALTER TABLE "ReturnRequest" DROP CONSTRAINT IF EXISTS "ReturnRequest_replacementLabelId_fkey";

ALTER TABLE "ReturnRequest"
  ADD CONSTRAINT "ReturnRequest_replacementLabelId_fkey"
  FOREIGN KEY ("replacementLabelId") REFERENCES "Label"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS "ReturnRequest_replacementLabelId_key" ON "ReturnRequest"("replacementLabelId");
