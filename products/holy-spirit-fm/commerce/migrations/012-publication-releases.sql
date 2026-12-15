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
