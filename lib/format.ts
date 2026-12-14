export function formatPrice(amount: number, currency = 'EUR') {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      minimumFractionDigits: ['XOF', 'XAF', 'JPY'].includes(currency) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    timeZone: process.env.NEXT_PUBLIC_TIMEZONE || 'Europe/Paris',
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function slugify(s: string) {
  return s
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Transforme « @pseudo », « pseudo », « t.me/pseudo » ou un lien d'invitation en lien https://t.me/… */
export function normalizeTelegram(input: string): string | null {
  const v = input.trim().replace(/^https?:\/\//i, '').replace(/^(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '');
  if (!v) return '';
  if (!/^[A-Za-z0-9_+\-/]{3,80}$/.test(v)) return null;
  return `https://t.me/${v}`;
}

/** Lien Telegram avec message pré-rempli (fonctionne pour un pseudo ; sinon ouvre juste la discussion). */
export function telegramLink(contact: string, text?: string) {
  if (!contact) return '';
  const isUser = /^https:\/\/t\.me\/[A-Za-z0-9_]{4,32}$/.test(contact);
  return text && isUser ? `${contact}?text=${encodeURIComponent(text)}` : contact;
}
