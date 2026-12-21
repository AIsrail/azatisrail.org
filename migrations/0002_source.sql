-- Источник: с какой страницы или рекламы пришел клиент.
ALTER TABLE contacts ADD COLUMN source TEXT NOT NULL DEFAULT 'unknown';
-- Кто спрашивал набор Fundan, пришел со страницы connect4pro; кто книгу, со страницы Azat Israilov.
UPDATE contacts SET source = 'connect4' WHERE offer = 'fundan';
UPDATE contacts SET source = 'azat' WHERE offer = 'book';
