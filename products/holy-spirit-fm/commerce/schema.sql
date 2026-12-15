CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
 name TEXT NOT NULL, email TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10000),
 delivery TEXT NOT NULL CHECK(delivery IN ('pickup','shipping')), locale TEXT NOT NULL CHECK(locale IN ('zh','en')),
 state TEXT NOT NULL DEFAULT 'requested' CHECK(state IN ('requested','quoted','accepted','reported','paid','fulfilled','cancelled')),
 subtotal INTEGER, tax INTEGER, shipping INTEGER, total INTEGER, delivery_note TEXT, quote_terms TEXT,
 checkout_state TEXT NOT NULL DEFAULT 'none' CHECK(checkout_state IN ('none','creating','ready','uncertain')), checkout_id TEXT, checkout_url TEXT, checkout_provider TEXT, actual_payment_method TEXT,
 payment_method TEXT CHECK(payment_method IN ('interac','card','apple_pay','google_pay','paypal','wechat_pay','alipay','cash')), payment_ref TEXT, paid_at TEXT, fulfilled_at TEXT,
 actual_fee_cents INTEGER CHECK(actual_fee_cents>=0), actual_net_cents INTEGER CHECK(actual_net_cents>=0), settlement_reference TEXT, settled_at TEXT,
 inventory_mode TEXT NOT NULL DEFAULT 'off' CHECK(inventory_mode IN ('off','preorder','stock')), inventory_state TEXT NOT NULL DEFAULT 'unallocated' CHECK(inventory_state IN ('unallocated','reserved','consumed','released')), tax_snapshot TEXT, quoted_at TEXT, cogs_cents INTEGER CHECK(cogs_cents>=0), cogs_reference TEXT, accepted_at TEXT, cart_snapshot TEXT, shipping_address TEXT, shipping_service TEXT CHECK(shipping_service IN ('pickup','lettermail','tracked','courier')), shipping_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(shipping_confirmed IN (0,1)), shipping_snapshot TEXT, carrier_rate_cache TEXT, shipping_carrier TEXT, shipping_tracking TEXT, actual_shipping_cents INTEGER CHECK(actual_shipping_cents>=0), shipped_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS unique_payment_reference ON orders(payment_ref) WHERE payment_ref IS NOT NULL;
CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS catalog_overrides (
 sku TEXT PRIMARY KEY, title_zh TEXT NOT NULL, title_en TEXT NOT NULL,
 sort_order INTEGER NOT NULL CHECK(sort_order>=0), status TEXT NOT NULL CHECK(status IN ('draft','listed','archived')),
 price_cents INTEGER CHECK(price_cents>0), weight_g REAL CHECK(weight_g>0), width_mm REAL CHECK(width_mm>0), length_mm REAL CHECK(length_mm>0), thickness_mm REAL CHECK(thickness_mm>0),
 revision INTEGER NOT NULL CHECK(revision>=1), updated_at TEXT NOT NULL,
 CHECK(status<>'listed' OR price_cents IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS print_batches (
 id TEXT PRIMARY KEY, sku TEXT NOT NULL CHECK(sku IN ('BP-1-01','BP-1-02','BP-1-03','BP-1-04','BP-1-05','BP-1-06','BP-1-07','BP-1-08','BP-1-09','BP-1-10')),
 planned INTEGER NOT NULL CHECK(planned BETWEEN 1 AND 1000000), supplier TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL, received_at TEXT, accepted INTEGER, rejected INTEGER, cost_cents INTEGER CHECK(cost_cents>=0),
 CHECK((received_at IS NULL AND accepted IS NULL AND rejected IS NULL AND cost_cents IS NULL) OR (received_at IS NOT NULL AND accepted>=0 AND rejected>=0 AND accepted+rejected<=planned))
);
CREATE TABLE IF NOT EXISTS inventory_adjustments (
 id TEXT PRIMARY KEY, sku TEXT NOT NULL CHECK(sku IN ('BP-1-01','BP-1-02','BP-1-03','BP-1-04','BP-1-05','BP-1-06','BP-1-07','BP-1-08','BP-1-09','BP-1-10')),
 delta INTEGER NOT NULL CHECK(delta BETWEEN -1000000 AND 1000000 AND delta<>0), reason TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE VIEW IF NOT EXISTS inventory_totals AS
WITH skus(sku) AS (VALUES ('BP-1-01'),('BP-1-02'),('BP-1-03'),('BP-1-04'),('BP-1-05'),('BP-1-06'),('BP-1-07'),('BP-1-08'),('BP-1-09'),('BP-1-10')),
incoming AS (SELECT sku,SUM(accepted) n FROM print_batches WHERE received_at IS NOT NULL GROUP BY sku),
adjusted AS (SELECT sku,SUM(delta) n FROM inventory_adjustments GROUP BY sku),
demand AS (SELECT json_extract(j.value,'$.sku') sku,
 SUM(CASE WHEN o.inventory_state='reserved' THEN json_extract(j.value,'$.quantity') ELSE 0 END) reserved,
 SUM(CASE WHEN o.inventory_state='consumed' THEN json_extract(j.value,'$.quantity') ELSE 0 END) consumed,
 SUM(CASE WHEN o.inventory_state='unallocated' AND o.inventory_mode='preorder' AND o.state NOT IN ('cancelled','fulfilled') THEN json_extract(j.value,'$.quantity') ELSE 0 END) preorder
 FROM orders o,json_each(o.cart_snapshot,'$.components') j WHERE o.inventory_mode<>'off' GROUP BY 1)
SELECT skus.sku,COALESCE(incoming.n,0)+COALESCE(adjusted.n,0)-COALESCE(demand.consumed,0) on_hand,
 COALESCE(demand.reserved,0) reserved,COALESCE(incoming.n,0)+COALESCE(adjusted.n,0)-COALESCE(demand.consumed,0)-COALESCE(demand.reserved,0) available,
 COALESCE(demand.preorder,0) preorder_demand FROM skus LEFT JOIN incoming USING(sku) LEFT JOIN adjusted USING(sku) LEFT JOIN demand USING(sku);
CREATE TRIGGER IF NOT EXISTS inventory_reserve_guard BEFORE UPDATE OF inventory_state ON orders
WHEN NEW.inventory_state='reserved' AND OLD.inventory_state<>'reserved'
BEGIN
 SELECT CASE WHEN OLD.inventory_state<>'unallocated' OR NEW.inventory_mode='off' OR NEW.cart_snapshot IS NULL OR json_array_length(NEW.cart_snapshot,'$.components')<1 THEN RAISE(ABORT,'inventory_transition') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.cart_snapshot,'$.components') j LEFT JOIN inventory_totals t ON t.sku=json_extract(j.value,'$.sku') WHERE t.sku IS NULL OR t.available<json_extract(j.value,'$.quantity')) THEN RAISE(ABORT,'insufficient_inventory') END;
END;
CREATE TRIGGER IF NOT EXISTS inventory_transition_guard BEFORE UPDATE OF inventory_state ON orders
WHEN NEW.inventory_state<>OLD.inventory_state
BEGIN
 SELECT CASE WHEN NOT ((OLD.inventory_state='unallocated' AND NEW.inventory_state IN ('reserved','released')) OR (OLD.inventory_state='reserved' AND NEW.inventory_state IN ('consumed','released'))) THEN RAISE(ABORT,'inventory_transition') END;
END;
CREATE TRIGGER IF NOT EXISTS inventory_dispatch_guard BEFORE UPDATE OF shipped_at,state ON orders
WHEN OLD.inventory_mode<>'off' AND ((OLD.shipped_at IS NULL AND NEW.shipped_at IS NOT NULL) OR (OLD.state<>'fulfilled' AND NEW.state='fulfilled'))
BEGIN
 SELECT CASE WHEN NEW.inventory_state<>'consumed' OR OLD.inventory_state NOT IN ('reserved','consumed') THEN RAISE(ABORT,'inventory_not_reserved') END;
END;
CREATE TRIGGER IF NOT EXISTS inventory_adjust_guard BEFORE INSERT ON inventory_adjustments
WHEN NEW.delta<0
BEGIN
 SELECT CASE WHEN (SELECT available FROM inventory_totals WHERE sku=NEW.sku)<-NEW.delta THEN RAISE(ABORT,'insufficient_inventory') END;
END;

CREATE TABLE IF NOT EXISTS commerce_settings (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL CHECK(revision>=1), settings_json TEXT NOT NULL CHECK(json_valid(settings_json)), updated_at TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS tax_settings (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL CHECK(revision>=1), policy_json TEXT NOT NULL CHECK(json_valid(policy_json)));

CREATE TABLE IF NOT EXISTS customer_profiles (
 email TEXT PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('unclassified','individual','group','church_order','organization')),
 organization TEXT NOT NULL DEFAULT '', revision INTEGER NOT NULL CHECK(revision>=1), updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_email_idx ON orders(email);
CREATE TABLE IF NOT EXISTS notification_outbox (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), kind TEXT NOT NULL CHECK(kind IN ('requested','quoted','accepted','payment_reminder','paid','receipt','shipped','fulfilled','cancelled')),
 state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','accepted_by_provider','uncertain','suppressed')),
 created_at TEXT NOT NULL, attempted_at TEXT, provider_id TEXT, finished_at TEXT,
 UNIQUE(order_id,kind)
);
CREATE INDEX IF NOT EXISTS notification_state_idx ON notification_outbox(state,created_at);
CREATE TRIGGER IF NOT EXISTS notification_order_created AFTER INSERT ON orders BEGIN
 INSERT OR IGNORE INTO notification_outbox(id,order_id,kind,created_at) VALUES(NEW.id||':requested',NEW.id,'requested',NEW.created_at);
END;
CREATE TRIGGER IF NOT EXISTS notification_order_state AFTER UPDATE OF state ON orders
WHEN NEW.state<>OLD.state AND NEW.state IN ('quoted','accepted','paid','fulfilled','cancelled') BEGIN
 INSERT OR IGNORE INTO notification_outbox(id,order_id,kind,created_at) VALUES(NEW.id||':'||NEW.state,NEW.id,NEW.state,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
 INSERT OR IGNORE INTO notification_outbox(id,order_id,kind,created_at) SELECT NEW.id||':receipt',NEW.id,'receipt',NEW.paid_at WHERE NEW.state='paid' AND NEW.tax_snapshot IS NOT NULL;
END;
CREATE TRIGGER IF NOT EXISTS notification_dispatch AFTER UPDATE OF shipped_at ON orders
WHEN OLD.shipped_at IS NULL AND NEW.shipped_at IS NOT NULL BEGIN
 INSERT OR IGNORE INTO notification_outbox(id,order_id,kind,created_at) VALUES(NEW.id||':shipped',NEW.id,'shipped',NEW.shipped_at);
END;

CREATE UNIQUE INDEX IF NOT EXISTS checkout_id_unique ON orders(checkout_provider,checkout_id) WHERE checkout_id IS NOT NULL;
