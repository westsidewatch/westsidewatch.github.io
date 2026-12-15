CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
 name TEXT NOT NULL, email TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10000),
 delivery TEXT NOT NULL CHECK(delivery IN ('pickup','shipping')), locale TEXT NOT NULL CHECK(locale IN ('zh','en')),
 state TEXT NOT NULL DEFAULT 'requested' CHECK(state IN ('requested','quoted','accepted','reported','paid','fulfilled','cancelled')),
 subtotal INTEGER, tax INTEGER, shipping INTEGER, total INTEGER, delivery_note TEXT, quote_terms TEXT,
 payment_method TEXT CHECK(payment_method IN ('interac','card','apple_pay','google_pay','paypal','wechat_pay','alipay','cash')), payment_ref TEXT, paid_at TEXT, fulfilled_at TEXT,
 actual_fee_cents INTEGER CHECK(actual_fee_cents>=0), actual_net_cents INTEGER CHECK(actual_net_cents>=0), settlement_reference TEXT, settled_at TEXT,
 cart_snapshot TEXT, shipping_address TEXT, shipping_service TEXT CHECK(shipping_service IN ('pickup','lettermail','tracked','courier')), shipping_confirmed INTEGER NOT NULL DEFAULT 0 CHECK(shipping_confirmed IN (0,1)), shipping_snapshot TEXT, carrier_rate_cache TEXT, shipping_carrier TEXT, shipping_tracking TEXT, actual_shipping_cents INTEGER CHECK(actual_shipping_cents>=0), shipped_at TEXT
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
