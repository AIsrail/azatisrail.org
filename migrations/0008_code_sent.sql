-- Отправлен ли код клиенту: дата и время отправки (пусто: еще не отправлен).
ALTER TABLE codes ADD COLUMN sent_at TEXT NOT NULL DEFAULT '';
