-- R26 one-time migration; apply atomically on a backed-up closed database.
-- R26 physical inventory registry, independent of sellable catalog.
CREATE TABLE IF NOT EXISTS inventory_skus (
 sku TEXT PRIMARY KEY, volume_id TEXT NOT NULL, registered_at TEXT NOT NULL,
 CHECK(length(sku) BETWEEN 1 AND 40)
);
INSERT INTO inventory_skus(sku,volume_id,registered_at) VALUES ('BP-1-01','banlan-festive-v01','legacy'),('BP-1-02','banlan-festive-v01','legacy'),('BP-1-03','banlan-festive-v01','legacy'),('BP-1-04','banlan-festive-v01','legacy'),('BP-1-05','banlan-festive-v01','legacy'),('BP-1-06','banlan-festive-v01','legacy'),('BP-1-07','banlan-festive-v01','legacy'),('BP-1-08','banlan-festive-v01','legacy'),('BP-1-09','banlan-festive-v01','legacy'),('BP-1-10','banlan-festive-v01','legacy') ON CONFLICT(sku) DO NOTHING;

DROP TRIGGER IF EXISTS return_restock;
DROP TRIGGER IF EXISTS inventory_reserve_guard;
DROP TRIGGER IF EXISTS inventory_transition_guard;
DROP TRIGGER IF EXISTS inventory_dispatch_guard;
DROP TRIGGER IF EXISTS inventory_adjust_guard;
DROP VIEW inventory_totals;
ALTER TABLE print_batches RENAME TO print_batches_r25;
ALTER TABLE inventory_adjustments RENAME TO inventory_adjustments_r25;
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

INSERT INTO print_batches(id,sku,planned,supplier,note,created_at,received_at,accepted,rejected,cost_cents) SELECT id,sku,planned,supplier,note,created_at,received_at,accepted,rejected,cost_cents FROM print_batches_r25;
INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) SELECT id,sku,delta,reason,created_at FROM inventory_adjustments_r25;
DROP TABLE print_batches_r25;
DROP TABLE inventory_adjustments_r25;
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


CREATE TRIGGER IF NOT EXISTS return_restock AFTER INSERT ON return_receipts BEGIN
 INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) SELECT NEW.id||':'||json_extract(j.value,'$.sku'),json_extract(j.value,'$.sku'),json_extract(j.value,'$.restock'),'Verified return '||NEW.id,NEW.received_at FROM json_each(NEW.components) j WHERE json_extract(j.value,'$.restock')>0;
END;
