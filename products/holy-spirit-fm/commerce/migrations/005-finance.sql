ALTER TABLE orders ADD COLUMN tax_snapshot TEXT;
ALTER TABLE orders ADD COLUMN quoted_at TEXT;
ALTER TABLE orders ADD COLUMN cogs_cents INTEGER CHECK(cogs_cents>=0);
ALTER TABLE orders ADD COLUMN cogs_reference TEXT;
CREATE TABLE IF NOT EXISTS tax_settings (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL CHECK(revision>=1), policy_json TEXT NOT NULL CHECK(json_valid(policy_json)));
