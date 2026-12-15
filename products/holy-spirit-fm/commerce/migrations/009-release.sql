CREATE TABLE IF NOT EXISTS release_metadata (id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL CHECK(version=19));
INSERT INTO release_metadata(id,version) VALUES(1,19) ON CONFLICT(id) DO NOTHING;
