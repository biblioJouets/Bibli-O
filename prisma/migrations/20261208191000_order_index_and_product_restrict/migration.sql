-- Index des webhooks Stripe et conservation de l'historique de location.
CREATE INDEX IF NOT EXISTS "Orders_stripeSubscriptionId_idx" ON "Orders"("stripeSubscriptionId");

ALTER TABLE "OrderProducts" DROP CONSTRAINT IF EXISTS "OrderProducts_ProductId_fkey";
ALTER TABLE "OrderProducts"
  ADD CONSTRAINT "OrderProducts_ProductId_fkey"
  FOREIGN KEY ("ProductId") REFERENCES "Products"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
