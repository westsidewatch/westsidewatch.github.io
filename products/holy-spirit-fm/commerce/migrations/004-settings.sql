CREATE TABLE IF NOT EXISTS commerce_settings (
 id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL CHECK(revision>=1),
 settings_json TEXT NOT NULL CHECK(json_valid(settings_json)), updated_at TEXT NOT NULL
);
