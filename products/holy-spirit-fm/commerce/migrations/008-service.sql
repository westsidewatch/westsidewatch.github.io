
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
