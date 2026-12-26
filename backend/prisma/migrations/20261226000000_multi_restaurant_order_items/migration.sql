DROP TRIGGER "order_items_validate_totals" ON "order_items";

ALTER TABLE "order_items"
ADD COLUMN "restaurant_id" TEXT;

UPDATE "order_items"
SET "restaurant_id" = "dishes"."restaurant_id"
FROM "dishes"
WHERE "order_items"."dish_id" = "dishes"."id";

ALTER TABLE "order_items"
ALTER COLUMN "restaurant_id" SET NOT NULL;

CREATE INDEX "order_items_restaurant_id_idx"
ON "order_items"("restaurant_id");

ALTER TABLE "order_items"
ADD CONSTRAINT "order_items_restaurant_id_fkey"
FOREIGN KEY ("restaurant_id")
REFERENCES "restaurants"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

CREATE CONSTRAINT TRIGGER "order_items_validate_totals"
AFTER INSERT OR UPDATE OR DELETE ON "order_items"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION "validate_order_totals"();
