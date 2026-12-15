ALTER TABLE orders ADD COLUMN checkout_state TEXT NOT NULL DEFAULT 'none' CHECK(checkout_state IN ('none','creating','ready','uncertain'));
ALTER TABLE orders ADD COLUMN checkout_id TEXT;
ALTER TABLE orders ADD COLUMN checkout_url TEXT;
ALTER TABLE orders ADD COLUMN checkout_provider TEXT;
ALTER TABLE orders ADD COLUMN actual_payment_method TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS checkout_id_unique ON orders(checkout_provider,checkout_id) WHERE checkout_id IS NOT NULL;
