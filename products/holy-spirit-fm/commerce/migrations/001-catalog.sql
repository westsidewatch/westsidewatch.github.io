CREATE TABLE IF NOT EXISTS catalog_overrides (
 sku TEXT PRIMARY KEY, title_zh TEXT NOT NULL, title_en TEXT NOT NULL,
 sort_order INTEGER NOT NULL CHECK(sort_order>=0), status TEXT NOT NULL CHECK(status IN ('draft','listed','archived')),
 price_cents INTEGER CHECK(price_cents>0), weight_g REAL CHECK(weight_g>0), width_mm REAL CHECK(width_mm>0), length_mm REAL CHECK(length_mm>0), thickness_mm REAL CHECK(thickness_mm>0),
 revision INTEGER NOT NULL CHECK(revision>=1), updated_at TEXT NOT NULL,
 CHECK(status<>'listed' OR price_cents IS NOT NULL)
);
