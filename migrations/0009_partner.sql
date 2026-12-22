-- Партнерская программа по книге: код партнера у клиента и отметка о выплате.
ALTER TABLE contacts ADD COLUMN partner TEXT NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN partner_paid_at TEXT NOT NULL DEFAULT '';
CREATE TABLE partners (code TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '');
