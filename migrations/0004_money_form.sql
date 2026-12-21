-- Деньги: дата оплаты и своя сумма (пусто означает обычную цену предложения).
ALTER TABLE contacts ADD COLUMN paid_at TEXT NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN amount INTEGER;
-- Ограничение на число заявок с формы сайта.
CREATE TABLE form_hit (ip TEXT NOT NULL, at INTEGER NOT NULL);
