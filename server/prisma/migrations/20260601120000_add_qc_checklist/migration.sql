-- CreateEnum
CREATE TYPE "public"."QcResult" AS ENUM ('PASSED', 'FAILED');

-- CreateTable
CREATE TABLE "public"."QcChecklist" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "productionDate" TIMESTAMP(3) NOT NULL,
    "expiredDate" TIMESTAMP(3) NOT NULL,
    "weightOk" BOOLEAN NOT NULL,
    "sealOk" BOOLEAN NOT NULL,
    "labelOk" BOOLEAN NOT NULL,
    "result" "public"."QcResult" NOT NULL,
    "notes" TEXT,
    "checkedBy" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QcChecklist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "QcChecklist_invoiceId_key" ON "public"."QcChecklist"("invoiceId");

-- AddForeignKey
ALTER TABLE "public"."QcChecklist" ADD CONSTRAINT "QcChecklist_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "public"."Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QcChecklist" ADD CONSTRAINT "QcChecklist_checkedBy_fkey" FOREIGN KEY ("checkedBy") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
