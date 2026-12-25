import type { APIRoute } from 'astro';
import { STATUSES, OFFERS, CHANNELS, SOURCES, PAID, amountOf, commissionOf, COOKIE, SECURITY_HEADERS, validSession, needsBook } from '../../lib/crm';
export const prerender = false;

export const GET: APIRoute = async ({ cookies, locals, redirect, url }) => {
  const env = (locals as any).runtime?.env ?? {};
  if (!env.DB || !(await validSession(env.CRM_PASSWORD, cookies.get(COOKIE)?.value))) return redirect('/crm', 302);
  const { results } = await env.DB.prepare('SELECT * FROM contacts ORDER BY id').all();
  // Апостроф впереди не дает Excel выполнить текст клиента как формулу.
  const cell = (v: unknown) => {
    const s = String(v ?? '');
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const ship = url.searchParams.get('list') === 'ship';
  const lines = ship ? [
    ['Имя', 'Телефон', 'Город', 'Адрес', 'Что отправить'],
    ...results.filter((c: any) => needsBook(c) && !c.book_sent).map((c: any) => [c.name, c.phone, c.city, c.address, OFFERS[c.offer]]),
  ] : [
    ['Имя', 'Телефон', 'Источник', 'Откуда пишет', 'Что хочет', 'Статус', 'Город', 'Адрес', 'Заметка', 'Напомнить', 'Добавлен', 'Оплачено, сом', 'Дата оплаты', 'Книга отправлена', 'Дата отправки книги', 'Отправление', 'Партнер', 'Комиссия партнеру, сом', 'Партнеру выплачено'],
    ...results.map((c: any) => [c.name, c.phone, SOURCES[c.source], CHANNELS[c.channel], OFFERS[c.offer], STATUSES[c.status], c.city, c.address, c.note, c.next_date, c.created_at, PAID.includes(c.status) ? amountOf(c) : '', c.paid_at, c.book_sent ? 'да' : 'нет', c.book_sent_at, c.track, c.partner, c.partner && PAID.includes(c.status) ? commissionOf(c) : '', c.partner_paid_at]),
  ];
  return new Response('﻿' + lines.map((l) => l.map(cell).join(';')).join('\r\n'), {
    headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${ship ? 'ship' : 'clients'}.csv"` },
  });
};
