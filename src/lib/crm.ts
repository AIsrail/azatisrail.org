// CRM: вход по паролю и общие списки. Только для серверных страниц /crm.
export const STATUSES: Record<string, string> = {
  new: 'Новый',
  replied: 'Ответили',
  wait: 'Ждем оплату',
  paid: 'Оплатил',
  done: 'Доставлено',
  no: 'Отказ',
};
// Кнопка «Дальше»: на какой этап переходит клиент.
export const NEXT: Record<string, string> = { new: 'replied', replied: 'wait', wait: 'paid', paid: 'done' };
export const WHO: Record<string, string> = { in: 'Клиент', out: 'Мы', note: 'Заметка' };
export const OFFERS: Record<string, string> = {
  book: 'Книга, 1900 сом',
  fundan: 'Fundan 2 мес + книга, 2000 сом',
  other: 'Другое',
};
export const PRICES: Record<string, number> = { book: 1900, fundan: 2000, other: 0 };
export const PAID = ['paid', 'done'];
// Телефон для поиска повторов: последние 9 цифр, чтобы 0700... и +996 700... считались одним номером.
export const phoneKey = (phone: string) => String(phone).replace(/\D/g, '').slice(-9);
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const isPastDate = (d: string, day: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= day;
// Книгу отправляем тем, кто оплатил книгу или набор с книгой.
export const needsBook = (c: { status: string; offer: string }) => PAID.includes(c.status) && c.offer !== 'other';
export const ruDate = (d: string) => (d ? d.split('-').reverse().join('.') : '');
// Своя сумма, если указана, иначе обычная цена предложения.
export const amountOf = (c: { amount?: number | null; offer: string }) => c.amount ?? PRICES[c.offer] ?? 0;
// Партнерам за проданную книгу положено 15% от фактической оплаты. Выплаты владелец делает сам, здесь только учет.
export const PARTNER_PCT = 15;
export const commissionOf = (c: { amount?: number | null; offer: string }) => Math.round((amountOf(c) * PARTNER_PCT) / 100);
export const cleanPartner = (v: unknown) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20);
export const CHANNELS: Record<string, string> = {
  whatsapp: 'WhatsApp',
  messenger: 'Messenger',
  telegram: 'Telegram',
  site: 'Сайт',
  call: 'Звонок',
};

// С какой страницы или рекламы пришел клиент. Первый пункт ставится по умолчанию.
export const SOURCES: Record<string, string> = {
  unknown: 'Не знаю',
  azat: 'ФБ Azat Israilov',
  connect4: 'ФБ connect4pro',
  instagram: 'Instagram',
  tgbot: 'Telegram-бот',
  site: 'Сайт',
  friend: 'Знакомые',
};

export const COOKIE = 'crm_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 14;
export const MIN_PASSWORD = 10;

const enc = new TextEncoder();

async function sign(password: string, text: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(text));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function makeSession(password: string) {
  const until = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${until}.${await sign(password, `session:${until}`)}`;
}

export async function validSession(password: string | undefined, value: string | undefined) {
  if (!password || password.length < MIN_PASSWORD || !value) return false;
  const [until, mac] = value.split('.');
  if (!mac || !(Number(until) > Date.now() / 1000)) return false;
  return same(mac, await sign(password, `session:${until}`));
}

export async function passwordMatches(password: string, given: string) {
  return same(await sign(password, 'login'), await sign(given, 'login'));
}

export const today = () => new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10); // Бишкек, UTC+6

export const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

// Номер для ссылки wa.me: местный 0XXXXXXXXX превращается в 996XXXXXXXXX.
export const waNumber = (phone: string) => {
  const d = String(phone).replace(/\D/g, '');
  return d.length === 10 && d.startsWith('0') ? `996${d.slice(1)}` : d;
};

// Акция в два этапа: до 31 декабря набор Fundan + книга, до 10 января книга с подарками.
export const PROMO = [
  { until: '2026-12-31', text: '2 месяца Fundan + книга, 2000 сом' },
  { until: '2027-01-10', text: 'книга 1900 сом + подарки (месяц Fundan, подбор 5 возможностей, вебинар)' },
];
export const promoNow = (day: string) => PROMO.filter((x) => day <= x.until);
// Какой доступ к Fundan положен купившему: набор дает 2 месяца, книга дает 1 месяц в подарок.
export const giftPlan = (c: { offer: string }) => (c.offer === 'fundan' ? '2m_book' : 'month');

// Последний наш ответ и реакция клиента по истории (события по возрастанию номера).
export function replyInfo(c: { status: string; paid_at: string; codes_n?: number }, evs: { who: string; text: string; at: string }[]) {
  let lastOut = -1;
  evs.forEach((e, i) => { if (e.who === 'out') lastOut = i; });
  // Последнее слово за клиентом: он написал, а мы еще не ответили.
  const talk = evs.filter((e) => e.who === 'in' || e.who === 'out');
  const awaiting = talk.length > 0 && talk[talk.length - 1].who === 'in';
  const ddmm = (at: string) => `${at.slice(8, 10)}.${at.slice(5, 7)}`;
  const outAt = lastOut >= 0 ? `${ddmm(evs[lastOut].at)} ${evs[lastOut].at.slice(11, 16)}` : '';
  let reaction = '';
  if (PAID.includes(c.status)) reaction = `оплатил${c.paid_at ? ` ${ddmm(c.paid_at + ' ')}` : ''}${c.codes_n ? ', код Fundan выдан' : ', код Fundan не выдан'}`;
  else if (lastOut >= 0) {
    const reply = evs.slice(lastOut + 1).filter((e) => e.who === 'in').pop();
    reaction = reply ? `ответил: «${reply.text.slice(0, 80)}»` : 'пока молчит';
  }
  return { outAt, reaction, awaiting };
}

// Что делать с клиентом прямо сейчас: одна строка и цвет (urgent красный, go зеленый, wait желтый, new синий).
export function nextStep(c: any, day: string): { text: string; then?: string; tone: string } {
  if (c.status === 'no') return { text: 'Отказ, делать ничего не нужно', tone: 'idle' };
  const parts: string[] = [];
  const open = c.status !== 'done';
  if (open && c.reply?.awaiting) parts.push('ответить клиенту');
  if (open && c.next_date && c.next_date <= day) parts.push('напомнить о себе');
  const urgent = parts.length > 0;
  if (needsBook(c)) {
    if (!c.codes_n) parts.push('выдать код Fundan');
    else if (!c.codes_sent) parts.push('отправить клиенту код Fundan');
    if (!c.book_sent) parts.push('отправить книгу');
  }
  if (parts.length) {
    const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
    return { text: cap(parts[0]), then: parts.length > 1 ? parts.slice(1).join(', ') : undefined, tone: urgent ? 'urgent' : 'go' };
  }
  const when = c.next_date ? `, напомнить ${ruDate(c.next_date)}` : ', назначьте напоминание';
  if (c.status === 'new') return { text: 'Ответить на первое сообщение', tone: 'new' };
  if (c.status === 'replied') return { text: `Ждем клиента${when}`, tone: 'wait' };
  if (c.status === 'wait') return { text: 'Ждем оплату и чек', tone: 'wait' };
  if (c.status === 'paid') return { text: 'Все выдано. Нажмите «Дальше», когда клиент получит книгу', tone: 'ok' };
  return { text: 'Закрыт', tone: 'idle' };
}
