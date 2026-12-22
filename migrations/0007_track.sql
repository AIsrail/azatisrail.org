-- Как отправлена книга: перевозчик и номер отправления.
ALTER TABLE contacts ADD COLUMN track TEXT NOT NULL DEFAULT '';
