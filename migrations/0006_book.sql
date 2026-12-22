-- Отправка книги: отправлена ли (0 или 1) и дата отправки.
ALTER TABLE contacts ADD COLUMN book_sent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE contacts ADD COLUMN book_sent_at TEXT NOT NULL DEFAULT '';
-- Те, у кого этап «Доставлено», книгу уже получили.
UPDATE contacts SET book_sent = 1 WHERE status = 'done';
