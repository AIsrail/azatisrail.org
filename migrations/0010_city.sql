-- Город доставки отдельным полем: нужен для списка на отправку.
ALTER TABLE contacts ADD COLUMN city TEXT NOT NULL DEFAULT '';
