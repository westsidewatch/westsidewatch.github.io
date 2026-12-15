ALTER TABLE orders ADD COLUMN inventory_mode TEXT NOT NULL DEFAULT 'off' CHECK(inventory_mode IN ('off','preorder','stock'));
ALTER TABLE orders ADD COLUMN inventory_state TEXT NOT NULL DEFAULT 'unallocated' CHECK(inventory_state IN ('unallocated','reserved','consumed','released'));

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
