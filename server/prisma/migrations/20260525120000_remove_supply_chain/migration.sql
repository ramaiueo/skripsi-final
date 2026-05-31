-- Drop supply chain tables (catalog, offers, purchase orders)
DROP TABLE IF EXISTS "OrderResponse" CASCADE;
DROP TABLE IF EXISTS "PurchaseOrderItem" CASCADE;
DROP TABLE IF EXISTS "PurchaseOrder" CASCADE;
DROP TABLE IF EXISTS "CatalogOffer" CASCADE;
DROP TABLE IF EXISTS "Catalog" CASCADE;

DROP TYPE IF EXISTS "OrderResponseStatus";
DROP TYPE IF EXISTS "PurchaseOrderItemStatus";
DROP TYPE IF EXISTS "PurchaseOrderStatus";
DROP TYPE IF EXISTS "CatalogOfferStatus";
