// Выдача кода доступа на fundan.cc. Ключ живет только на сервере (секрет FUNDAN_ISSUE_KEY).
export const PLANS: Record<string, string> = { month: '1 месяц', year: '12 месяцев', '2m_book': '2 месяца + книга' };

// Одна оплата имеет один номер: двойное нажатие вернет тот же код, новая оплата даст новый.
export const refFor = (c: { id: number; paid_at: string }) => `crm-${c.id}${c.paid_at ? `-${c.paid_at.replace(/\D/g, '')}` : ''}`;

const ERRORS: Record<number, string> = {
  400: 'fundan.cc не принял запрос.',
  401: 'Ключи в CRM и на fundan.cc не совпадают.',
  409: 'Акция с книгой на fundan.cc закончилась, выберите другой срок.',
  503: 'На fundan.cc еще не введен ключ.',
};

export async function issueCode(env: any, plan: string, ref: string) {
  const key: string | undefined = env.FUNDAN_ISSUE_KEY;
  if (!key || key.length < 24) return { error: 'В CRM еще не введен ключ для fundan.cc.' };
  try {
    const res = await fetch(env.FUNDAN_ISSUE_URL || 'https://fundan.cc/api/crm/issue', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, ref }),
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    if (res.status !== 200) return { error: ERRORS[res.status] ?? `fundan.cc ответил ошибкой ${res.status}.` };
    const data: any = await res.json();
    if (typeof data.code !== 'string' || typeof data.text !== 'string' || !String(data.link).startsWith('https://fundan.cc/')) {
      return { error: 'fundan.cc прислал непонятный ответ.' };
    }
    return { code: data.code, text: data.text, link: String(data.link), expires_at: String(data.expires_at ?? '') };
  } catch {
    return { error: 'fundan.cc не отвечает. Попробуйте еще раз.' };
  }
}
