'use client';
import { useCart } from './CartProvider';
import { Icon } from './Icon';
import { telegramLink } from '@/lib/format';

/** Bouton Telegram toujours visible en bas à droite (si un contact est réglé dans le Dashboard). */
export function TelegramFloat() {
  const { telegram } = useCart();
  if (!telegram) return null;
  return (
    <a className="tg-float" href={telegramLink(telegram, 'Bonjour SPRINGFIELD MARKET ! J’ai une question 🙂')} target="_blank" rel="noreferrer" aria-label="Nous écrire sur Telegram">
      <Icon name="telegram" size={30} stroke={2.2} />
      <span>Telegram</span>
    </a>
  );
}

export function TelegramOrderButton({ text, label = 'Commander sur Telegram', block }: { text: string; label?: string; block?: boolean }) {
  const { telegram } = useCart();
  if (!telegram) return null;
  return (
    <a className={`btn btn-tg ${block ? 'btn-block' : ''}`} href={telegramLink(telegram, text)} target="_blank" rel="noreferrer">
      <Icon name="telegram" /> {label}
    </a>
  );
}
