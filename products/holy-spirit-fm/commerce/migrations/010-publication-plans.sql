-- R25 optional additive planning table; does not modify commercial SKU inventory or release schema marker.
CREATE TABLE IF NOT EXISTS publication_plans (
 id TEXT PRIMARY KEY, revision INTEGER NOT NULL CHECK(revision>=1),
 stage TEXT NOT NULL CHECK(stage IN ('draft','in_review','on_hold')),
 price_cents INTEGER CHECK(price_cents BETWEEN 1 AND 100000000),
 planned_quantity INTEGER CHECK(planned_quantity BETWEEN 1 AND 1000000),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=500), updated_at TEXT NOT NULL
);
