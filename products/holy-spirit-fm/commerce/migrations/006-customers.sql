ALTER TABLE orders ADD COLUMN accepted_at TEXT;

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
