// Прием заявок с форм сайта прямо в CRM.
import type { APIRoute } from 'astro';
import { today, cleanPartner } from '../lib/crm';
export const prerender = false;

const HOUR = 3600;
const fail = (status: number, text: string) =>
  new Response(
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Заявка не отправлена</title><body style="font:17px/1.6 system-ui,sans-serif;max-width:520px;margin:10vh auto;padding:0 20px"><h1 style="font-size:1.4rem">Заявка не отправлена</h1><p>${text}</p><p>Можно написать в <a href="https://wa.me/996559271827">WhatsApp +996 559 27 18 27</a>.</p><p><a href="javascript:history.back()">Вернуться к форме</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );

export const POST: APIRoute = async ({ request, url, locals, redirect }) => {
  if (request.headers.get('origin') !== url.origin) return new Response('Forbidden', { status: 403 });
  const db = (locals as any).runtime?.env?.DB;
  if (!db) return fail(503, 'Прием заявок временно не работает.');
  const form = await request.formData();
  const get = (k: string, max = 200) => String(form.get(k) ?? '').trim().slice(0, max);
  // Скрытое поле видят только боты: им отвечаем как обычно и ничего не пишем.
  if (get('website')) return redirect('/spasibo/', 303);
  if (!get('consent')) return fail(400, 'Нужна отметка о согласии на обработку данных.');

  const name = get('name', 100);
  const phone = get('phone', 40);
  const email = get('email', 120);
  const digits = phone.replace(/\D/g, '');
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (digits.length < 9 && !emailOk) return fail(400, 'Укажите телефон или email, чтобы мы могли ответить.');

  const now = Math.floor(Date.now() / 1000);
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  await db.prepare('DELETE FROM form_hit WHERE at <= ?').bind(now - 24 * HOUR).run();
  const hits = await db.prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN ip = ? AND at > ? THEN 1 ELSE 0 END) AS mine FROM form_hit').bind(ip, now - HOUR).first();
  if (hits.mine >= 5 || hits.total >= 200) return fail(429, 'Слишком много заявок подряд. Попробуйте позже.');
  await db.prepare('INSERT INTO form_hit (ip, at) VALUES (?, ?)').bind(ip, now).run();

  const partner = cleanPartner(get('ref', 40));
  const offer = get('offer') === 'book' ? 'book' : 'other';
  const text = [
    `Заявка с сайта (${offer === 'book' ? 'книга' : 'сообщение'})`,
    email && `Email: ${email}`,
    get('org', 120) && `Организация: ${get('org', 120)}`,
    get('type', 60) && `Кто: ${get('type', 60)}`,
    partner && `Партнер: ${partner}`,
    get('message', 1500),
  ].filter(Boolean).join('\n');

  // Тот же телефон с незакрытым делом: дописываем в его историю.
  let id: number | undefined;
  if (digits.length >= 9) {
    const open = await db.prepare("SELECT id, phone FROM contacts WHERE status IN ('new','replied','wait') AND phone != ''").all();
    id = open.results.find((c: any) => String(c.phone).replace(/\D/g, '').slice(-9) === digits.slice(-9))?.id;
  }
  if (id) {
    await db.prepare("UPDATE contacts SET next_date=?, partner=CASE WHEN partner='' THEN ? ELSE partner END, updated_at=datetime('now') WHERE id=?").bind(today(), partner, id).run();
  } else {
    const row = await db.prepare("INSERT INTO contacts (name, phone, channel, offer, status, address, source, partner) VALUES (?,?,'site',?,'new',?,'site',?) RETURNING id")
      .bind(name || email || phone, phone, offer, get('address', 300), partner).first();
    id = row.id;
  }
  await db.prepare("INSERT INTO events (contact_id, who, text) VALUES (?, 'in', ?)").bind(id, text).run();
  return redirect('/spasibo/', 303);
};
