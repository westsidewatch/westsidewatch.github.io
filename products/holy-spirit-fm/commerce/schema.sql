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

-- R26 physical inventory registry, independent of sellable catalog.
CREATE TABLE IF NOT EXISTS inventory_skus (
 sku TEXT PRIMARY KEY, volume_id TEXT NOT NULL, registered_at TEXT NOT NULL,
 CHECK(length(sku) BETWEEN 1 AND 40)
);
INSERT INTO inventory_skus(sku,volume_id,registered_at) VALUES ('BP-1-01','banlan-festive-v01','legacy'),('BP-1-02','banlan-festive-v01','legacy'),('BP-1-03','banlan-festive-v01','legacy'),('BP-1-04','banlan-festive-v01','legacy'),('BP-1-05','banlan-festive-v01','legacy'),('BP-1-06','banlan-festive-v01','legacy'),('BP-1-07','banlan-festive-v01','legacy'),('BP-1-08','banlan-festive-v01','legacy'),('BP-1-09','banlan-festive-v01','legacy'),('BP-1-10','banlan-festive-v01','legacy') ON CONFLICT(sku) DO NOTHING;
CREATE TABLE IF NOT EXISTS print_batches (
 id TEXT PRIMARY KEY, sku TEXT NOT NULL REFERENCES inventory_skus(sku),
 planned INTEGER NOT NULL CHECK(planned BETWEEN 1 AND 1000000), supplier TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL, edition_ref TEXT NOT NULL DEFAULT 'legacy-unrecorded' CHECK(length(edition_ref) BETWEEN 1 AND 120), received_at TEXT, accepted INTEGER, rejected INTEGER, cost_cents INTEGER CHECK(cost_cents>=0),
 CHECK((received_at IS NULL AND accepted IS NULL AND rejected IS NULL AND cost_cents IS NULL) OR (received_at IS NOT NULL AND accepted>=0 AND rejected>=0 AND accepted+rejected<=planned))
);
CREATE TABLE IF NOT EXISTS inventory_adjustments (
 id TEXT PRIMARY KEY, sku TEXT NOT NULL REFERENCES inventory_skus(sku),
 delta INTEGER NOT NULL CHECK(delta BETWEEN -1000000 AND 1000000 AND delta<>0), reason TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE VIEW IF NOT EXISTS inventory_totals AS
WITH skus AS (SELECT sku FROM inventory_skus),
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
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.cart_snapshot,'$.components') j WHERE json_type(j.value,'$.quantity') IS NOT 'integer' OR json_extract(j.value,'$.quantity')<1 OR json_type(j.value,'$.sku') IS NOT 'text') THEN RAISE(ABORT,'invalid_inventory_components') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM (SELECT json_extract(j.value,'$.sku') sku,SUM(json_extract(j.value,'$.quantity')) needed FROM json_each(NEW.cart_snapshot,'$.components') j GROUP BY 1) q LEFT JOIN inventory_totals t ON t.sku=q.sku WHERE t.sku IS NULL OR t.available<q.needed) THEN RAISE(ABORT,'insufficient_inventory') END;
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

CREATE TRIGGER IF NOT EXISTS inventory_registered_batch BEFORE INSERT ON print_batches BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM inventory_skus WHERE sku=NEW.sku) THEN RAISE(ABORT,'unknown_inventory_sku') END;
 SELECT CASE WHEN NEW.sku LIKE 'BP-2-%' AND (NEW.edition_ref='legacy-unrecorded' OR length(trim(NEW.edition_ref))=0) THEN RAISE(ABORT,'edition_reference_required') END;
END;
CREATE TRIGGER IF NOT EXISTS inventory_registered_adjustment BEFORE INSERT ON inventory_adjustments BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM inventory_skus WHERE sku=NEW.sku) THEN RAISE(ABORT,'unknown_inventory_sku') END;
END;
CREATE TRIGGER IF NOT EXISTS inventory_sku_immutable BEFORE UPDATE ON inventory_skus BEGIN SELECT RAISE(ABORT,'inventory_sku_immutable'); END;
CREATE TRIGGER IF NOT EXISTS inventory_sku_no_delete BEFORE DELETE ON inventory_skus BEGIN SELECT RAISE(ABORT,'inventory_sku_immutable'); END;
CREATE TRIGGER IF NOT EXISTS print_batch_edition_immutable BEFORE UPDATE OF sku,edition_ref ON print_batches BEGIN SELECT RAISE(ABORT,'print_batch_edition_immutable'); END;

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


CREATE TABLE IF NOT EXISTS service_cases (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), kind TEXT NOT NULL CHECK(kind IN ('cancel','refund','return','exchange')),
 reason TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'open' CHECK(state IN ('open','approved','closed','rejected')), created_at TEXT NOT NULL, resolved_at TEXT, resolution TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_service_case ON service_cases(order_id) WHERE state IN ('open','approved');
CREATE TABLE IF NOT EXISTS refund_records (
 id TEXT PRIMARY KEY, case_id TEXT NOT NULL UNIQUE REFERENCES service_cases(id), order_id TEXT NOT NULL REFERENCES orders(id),
 merchandise_cents INTEGER NOT NULL CHECK(merchandise_cents>=0), tax_cents INTEGER NOT NULL CHECK(tax_cents>=0), shipping_cents INTEGER NOT NULL CHECK(shipping_cents>=0),
 reference TEXT NOT NULL UNIQUE, verified_at TEXT NOT NULL, CHECK(merchandise_cents+tax_cents+shipping_cents>0)
);
CREATE INDEX IF NOT EXISTS refunds_order ON refund_records(order_id);
CREATE TABLE IF NOT EXISTS return_receipts (
 id TEXT PRIMARY KEY, case_id TEXT NOT NULL UNIQUE REFERENCES service_cases(id), order_id TEXT NOT NULL REFERENCES orders(id), components TEXT NOT NULL CHECK(json_valid(components)), reference TEXT NOT NULL, received_at TEXT NOT NULL
);
CREATE TRIGGER IF NOT EXISTS refund_guard BEFORE INSERT ON refund_records BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM service_cases c JOIN orders o ON o.id=c.order_id WHERE c.id=NEW.case_id AND c.order_id=NEW.order_id AND c.state='approved' AND c.kind IN ('cancel','refund','return') AND o.state IN ('paid','fulfilled') AND o.paid_at IS NOT NULL AND o.total=o.subtotal+o.tax+o.shipping) THEN RAISE(ABORT,'refund_state') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM orders o WHERE o.id=NEW.order_id AND (NEW.merchandise_cents+COALESCE((SELECT SUM(merchandise_cents) FROM refund_records WHERE order_id=o.id),0)>o.subtotal OR NEW.tax_cents+COALESCE((SELECT SUM(tax_cents) FROM refund_records WHERE order_id=o.id),0)>o.tax OR NEW.shipping_cents+COALESCE((SELECT SUM(shipping_cents) FROM refund_records WHERE order_id=o.id),0)>o.shipping)) THEN RAISE(ABORT,'refund_exceeds_original') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM orders o JOIN service_cases c ON c.id=NEW.case_id WHERE o.id=NEW.order_id AND c.kind='cancel' AND (o.shipped_at IS NOT NULL OR o.state='fulfilled' OR NEW.merchandise_cents+NEW.tax_cents+NEW.shipping_cents+COALESCE((SELECT SUM(merchandise_cents+tax_cents+shipping_cents) FROM refund_records WHERE order_id=o.id),0)<>o.total)) THEN RAISE(ABORT,'cancel_requires_full_remaining') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM service_cases c WHERE c.id=NEW.case_id AND c.kind='return' AND NOT EXISTS(SELECT 1 FROM return_receipts WHERE case_id=c.id)) THEN RAISE(ABORT,'return_receipt_required') END;
END;
CREATE TRIGGER IF NOT EXISTS refund_release AFTER INSERT ON refund_records BEGIN
 UPDATE orders SET inventory_state='released' WHERE id=NEW.order_id AND inventory_mode<>'off' AND inventory_state IN ('reserved','unallocated') AND shipped_at IS NULL AND state='paid' AND total=(SELECT SUM(merchandise_cents+tax_cents+shipping_cents) FROM refund_records WHERE order_id=NEW.order_id);
END;
CREATE TRIGGER IF NOT EXISTS service_dispatch_guard BEFORE UPDATE OF shipped_at,state ON orders
WHEN (OLD.shipped_at IS NULL AND NEW.shipped_at IS NOT NULL) OR (OLD.state<>'fulfilled' AND NEW.state='fulfilled') BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM service_cases WHERE order_id=OLD.id AND state IN ('open','approved')) OR COALESCE((SELECT SUM(merchandise_cents+tax_cents+shipping_cents) FROM refund_records WHERE order_id=OLD.id),0)>=OLD.total THEN RAISE(ABORT,'service_hold') END;
END;
CREATE TRIGGER IF NOT EXISTS return_guard BEFORE INSERT ON return_receipts BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM service_cases c JOIN orders o ON o.id=c.order_id WHERE c.id=NEW.case_id AND c.order_id=NEW.order_id AND c.state='approved' AND c.kind IN ('return','exchange') AND o.inventory_state='consumed' AND o.cart_snapshot IS NOT NULL) THEN RAISE(ABORT,'return_state') END;
 SELECT CASE WHEN json_type(NEW.components)<>'array' OR json_array_length(NEW.components)<1 OR EXISTS(SELECT 1 FROM json_each(NEW.components) j WHERE json_type(j.value,'$.received')<>'integer' OR json_type(j.value,'$.restock')<>'integer' OR json_extract(j.value,'$.received')<1 OR json_extract(j.value,'$.restock')<0 OR json_extract(j.value,'$.restock')>json_extract(j.value,'$.received') OR NOT EXISTS(SELECT 1 FROM orders o,json_each(o.cart_snapshot,'$.components') x WHERE o.id=NEW.order_id AND json_extract(x.value,'$.sku')=json_extract(j.value,'$.sku'))) THEN RAISE(ABORT,'invalid_return') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.components) j GROUP BY json_extract(j.value,'$.sku') HAVING COUNT(*)>1) THEN RAISE(ABORT,'invalid_return') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.components) j JOIN orders o ON o.id=NEW.order_id JOIN json_each(o.cart_snapshot,'$.components') x ON json_extract(x.value,'$.sku')=json_extract(j.value,'$.sku') WHERE json_extract(j.value,'$.received')+COALESCE((SELECT SUM(json_extract(y.value,'$.received')) FROM return_receipts rr,json_each(rr.components) y WHERE rr.order_id=NEW.order_id AND json_extract(y.value,'$.sku')=json_extract(j.value,'$.sku')),0)>json_extract(x.value,'$.quantity')) THEN RAISE(ABORT,'return_exceeds_original') END;
END;
CREATE TRIGGER IF NOT EXISTS return_restock AFTER INSERT ON return_receipts BEGIN
 INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) SELECT NEW.id||':'||json_extract(j.value,'$.sku'),json_extract(j.value,'$.sku'),json_extract(j.value,'$.restock'),'Verified return '||NEW.id,NEW.received_at FROM json_each(NEW.components) j WHERE json_extract(j.value,'$.restock')>0;
END;

CREATE TRIGGER IF NOT EXISTS service_close_guard BEFORE UPDATE OF state ON service_cases WHEN NEW.state='closed' BEGIN
 SELECT CASE WHEN NEW.kind='cancel' AND NOT EXISTS(SELECT 1 FROM orders o WHERE o.id=NEW.order_id AND (o.state='cancelled' OR o.total=(SELECT SUM(merchandise_cents+tax_cents+shipping_cents) FROM refund_records WHERE order_id=o.id))) THEN RAISE(ABORT,'service_not_resolved') END;
 SELECT CASE WHEN NEW.kind IN ('refund','return') AND NOT EXISTS(SELECT 1 FROM refund_records WHERE case_id=NEW.id) THEN RAISE(ABORT,'service_not_resolved') END;
 SELECT CASE WHEN NEW.kind='exchange' AND NOT EXISTS(SELECT 1 FROM return_receipts WHERE case_id=NEW.id) THEN RAISE(ABORT,'service_not_resolved') END;
END;
CREATE TRIGGER IF NOT EXISTS service_accept_guard BEFORE UPDATE OF state ON orders WHEN OLD.state='quoted' AND NEW.state='accepted' AND EXISTS(SELECT 1 FROM service_cases WHERE order_id=OLD.id AND state IN ('open','approved') AND kind='cancel') BEGIN
 SELECT RAISE(ABORT,'service_hold');
END;

CREATE TABLE IF NOT EXISTS release_metadata (id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL CHECK(version=19));
INSERT INTO release_metadata(id,version) VALUES(1,19) ON CONFLICT(id) DO NOTHING;

-- R25 optional additive planning table; does not modify commercial SKU inventory or release schema marker.
CREATE TABLE IF NOT EXISTS publication_plans (
 id TEXT PRIMARY KEY, revision INTEGER NOT NULL CHECK(revision>=1),
 stage TEXT NOT NULL CHECK(stage IN ('draft','in_review','on_hold')),
 price_cents INTEGER CHECK(price_cents BETWEEN 1 AND 100000000),
 planned_quantity INTEGER CHECK(planned_quantity BETWEEN 1 AND 1000000),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=500), updated_at TEXT NOT NULL
);

-- R28 immutable release event history; separate from planning and the original catalog.
CREATE TABLE IF NOT EXISTS publication_releases (
 sku TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision>=1),
 plan_revision INTEGER NOT NULL CHECK(plan_revision>=1),
 action TEXT NOT NULL CHECK(action IN ('approve','withdraw')),
 evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json)),
 recorded_at TEXT NOT NULL,
 PRIMARY KEY(sku,revision)
);
CREATE TRIGGER IF NOT EXISTS publication_release_no_update BEFORE UPDATE ON publication_releases BEGIN SELECT RAISE(ABORT,'release_immutable'); END;
CREATE TRIGGER IF NOT EXISTS publication_release_no_delete BEFORE DELETE ON publication_releases BEGIN SELECT RAISE(ABORT,'release_immutable'); END;
-- Reject stale releases at order insertion, even if approval changes between pricing and insertion.
CREATE TRIGGER IF NOT EXISTS publication_order_guard BEFORE INSERT ON orders
WHEN NEW.cart_snapshot IS NOT NULL AND EXISTS(SELECT 1 FROM json_each(NEW.cart_snapshot,'$.components') x WHERE json_extract(x.value,'$.sku') LIKE 'BP-2-%')
BEGIN
 SELECT CASE WHEN NEW.delivery<>'pickup' OR NEW.inventory_mode NOT IN ('stock','preorder') THEN RAISE(ABORT,'publication_pickup_only') END;
 SELECT CASE WHEN EXISTS(
  SELECT 1 FROM json_each(NEW.cart_snapshot,'$.components') x
  WHERE json_extract(x.value,'$.sku') LIKE 'BP-2-%' AND NOT EXISTS(
   SELECT 1 FROM publication_releases r JOIN publication_plans p ON p.id=r.sku JOIN inventory_skus i ON i.sku=r.sku
   WHERE r.sku=json_extract(x.value,'$.sku') AND r.revision=(SELECT MAX(revision) FROM publication_releases WHERE sku=r.sku)
   AND r.action='approve' AND p.revision=r.plan_revision AND p.stage='in_review'
   AND EXISTS(SELECT 1 FROM json_each(NEW.cart_snapshot,'$.lines') l WHERE json_extract(l.value,'$.kind')='single' AND json_extract(l.value,'$.sku')=r.sku AND json_extract(l.value,'$.release_revision')=r.revision)
  )
 ) THEN RAISE(ABORT,'publication_release_changed') END;
END;
