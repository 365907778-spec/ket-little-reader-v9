-- Run once in the new D1 database console before using the Worker.
-- Private sync snapshots are scoped to their service marker. Old versions are
-- pruned only after a successful new write, leaving the latest 30 versions.
CREATE TABLE IF NOT EXISTS ket_sync_snapshots_v1 (
  service TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version > 0),
  payload TEXT NOT NULL,
  PRIMARY KEY (service, version)
);
