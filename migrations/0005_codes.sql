-- Выданные коды доступа к fundan.cc.
CREATE TABLE codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  plan TEXT NOT NULL,
  ref TEXT NOT NULL,
  code TEXT NOT NULL,
  link TEXT NOT NULL,
  expires_at TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (ref, plan)
);
