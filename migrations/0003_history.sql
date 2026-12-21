-- История по клиенту: что написал он, что ответили мы, заметки и смена этапа.
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  who TEXT NOT NULL DEFAULT 'note',
  text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX events_contact ON events (contact_id, id);
