-- CreateTable
CREATE TABLE "SupplyChainLink" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "childId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyChainLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SupplyChainLink_parentId_idx" ON "SupplyChainLink"("parentId");

-- CreateIndex
CREATE INDEX "SupplyChainLink_childId_idx" ON "SupplyChainLink"("childId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyChainLink_parentId_childId_key" ON "SupplyChainLink"("parentId", "childId");

-- AddForeignKey
ALTER TABLE "SupplyChainLink" ADD CONSTRAINT "SupplyChainLink_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyChainLink" ADD CONSTRAINT "SupplyChainLink_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
