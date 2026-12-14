'use client';
import { useEffect, useState } from 'react';
import { Icon } from '../Icon';
import { api } from './api';

type Data = {
  shop: { currency: string; tagline: string; delivery_info: string; contact_telegram: string };
  telegram: { enabled: boolean; chat_id: string; has_token: boolean; token_preview: string };
  mode: string;
  access_link: string | null;
};
const CURRENCIES = [['EUR', 'Euro (€)'], ['XOF', 'Franc CFA BCEAO (FCFA)'], ['XAF', 'Franc CFA BEAC (FCFA)'], ['USD', 'Dollar US ($)'], ['CAD', 'Dollar canadien'], ['CHF', 'Franc suisse'], ['MAD', 'Dirham marocain'], ['TND', 'Dinar tunisien'], ['DZD', 'Dinar algérien'], ['GBP', 'Livre sterling']];

export function SettingsForm() {
  const [d, setD] = useState<Data | null>(null);
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean; where: string } | null>(null);
  const [chats, setChats] = useState<{ id: string; name: string }[] | null>(null);
  const [bot, setBot] = useState('');
  const [busy, setBusy] = useState('');

  const load = () => api<Data>('/api/admin/settings').then(setD).catch((e) => setMsg({ t: e.message, err: true, where: 'top' }));
  useEffect(() => { load(); }, []);
  if (!d) return <p className="muted">Chargement…</p>;

  const say = (where: string, t: string, err?: boolean) => setMsg({ where, t, err });

  async function saveShop(e: React.FormEvent) {
    e.preventDefault(); setBusy('shop');
    try { await api('/api/admin/settings', { method: 'PUT', json: { shop: d!.shop } }); say('shop', 'Réglages enregistrés ✔'); }
    catch (er) { say('shop', (er as Error).message, true); } finally { setBusy(''); }
  }
  async function saveContact(e: React.FormEvent) {
    e.preventDefault(); setBusy('contact');
    try {
      await api('/api/admin/settings', { method: 'PUT', json: { shop: d!.shop } });
      await load();
      say('contact', d!.shop.contact_telegram ? 'C’est en ligne ✔ Le bouton Telegram apparaît dans la boutique.' : 'Bouton Telegram retiré de la boutique.');
    } catch (er) { say('contact', (er as Error).message, true); } finally { setBusy(''); }
  }
  async function saveTg(e?: React.FormEvent, override?: Partial<Data['telegram']>) {
    e?.preventDefault(); setBusy('tg');
    const tg = { ...d!.telegram, ...override };
    try {
      await api('/api/admin/settings', { method: 'PUT', json: { telegram: { enabled: tg.enabled, chat_id: tg.chat_id, bot_token: token } } });
      setToken(''); await load(); say('tg', 'Configuration Telegram enregistrée ✔');
    } catch (er) { say('tg', (er as Error).message, true); } finally { setBusy(''); }
  }
  async function detect() {
    setBusy('detect'); setChats(null);
    try {
      const r = await api<{ bot: { username: string }; chats: { id: string; name: string }[] }>('/api/admin/telegram/detect', { method: 'POST', json: { bot_token: token } });
      setBot(r.bot.username); setChats(r.chats);
      if (!r.chats.length) say('tg', `Bot @${r.bot.username} trouvé, mais aucun message reçu. Envoyez « Bonjour » à votre bot dans Telegram puis recliquez.`, true);
      else say('tg', `Bot @${r.bot.username} connecté ! Choisissez la discussion ci-dessous.`);
    } catch (er) { say('tg', (er as Error).message, true); } finally { setBusy(''); }
  }
  async function test() {
    setBusy('test');
    try { await api('/api/admin/telegram/test', { method: 'POST' }); say('tg', 'Message de test envoyé ! Regardez votre Telegram 📱'); }
    catch (er) { say('tg', (er as Error).message, true); } finally { setBusy(''); }
  }

  const Msg = ({ where }: { where: string }) => msg?.where === where ? <div className={`alert ${msg.err ? 'alert-error' : 'alert-success'}`}>{msg.t}</div> : null;

  return (
    <>
      <div className="admin-top"><h1 className="title-pop">Réglages</h1></div>
      <Msg where="top" />
      <form className="card panel" onSubmit={saveContact} style={{ background: '#e3f5fe', borderColor: 'var(--ink)' }}>
        <h2 style={{ color: '#1683c4' }}><Icon name="telegram" /> Votre lien Telegram pour les clients</h2>
        <p className="mt-0">Mettez votre pseudo ou votre lien Telegram. Un <b>bouton bleu « Telegram »</b> apparaît alors partout dans la boutique : les clients peuvent vous écrire ou <b>envoyer leur commande en 1 clic</b>.</p>
        <div className="field">
          <label htmlFor="ctg">Pseudo ou lien Telegram</label>
          <input id="ctg" className="input" style={{ fontSize: '1.15rem' }} value={d.shop.contact_telegram ?? ''} autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => setD({ ...d, shop: { ...d.shop, contact_telegram: e.target.value } })} placeholder="@monpseudo  ou  https://t.me/monpseudo" />
          <span className="hint">Votre pseudo se trouve dans Telegram → Réglages → « Nom d’utilisateur ». Laissez vide pour cacher le bouton.</span>
        </div>
        <Msg where="contact" />
        <div className="row">
          <button className="btn btn-tg" disabled={busy === 'contact'}><Icon name="check" /> Enregistrer</button>
          {d.shop.contact_telegram && <a className="btn btn-white btn-sm" href="/" target="_blank" rel="noreferrer"><Icon name="eye" size={18} /> Voir la boutique</a>}
        </div>
      </form>
      <div className="card panel" style={{ background: d.access_link ? '#ddf7d0' : 'var(--yellow-soft)' }}>
        <h2><Icon name="shield" /> Accès à la boutique</h2>
        {d.access_link ? (
          <>
            <p className="mt-0"><b>Boutique privée activée.</b> Seules les personnes qui ont ce lien peuvent voir la boutique et commander :</p>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <input className="input" readOnly value={d.access_link} onFocus={(e) => e.target.select()} />
              <button type="button" className="btn btn-sm" onClick={() => { navigator.clipboard.writeText(d.access_link!); say('top', 'Lien copié ✔'); }}>Copier</button>
            </div>
            <p className="muted mb-0" style={{ fontSize: '.85rem' }}>Pour changer ce lien (et couper l’accès aux anciens), modifiez <span className="code">SHOP_ACCESS_CODE</span> dans Vercel puis faites « Redeploy ».</p>
          </>
        ) : (
          <p className="mt-0 mb-0">La boutique est <b>publique</b>. Pour la rendre accessible uniquement par un lien secret, ajoutez la variable <span className="code">SHOP_ACCESS_CODE</span> dans Vercel (voir le guide).</p>
        )}
      </div>
      <div className="grid-2">
        <div className="card panel">
          <h2><Icon name="send" /> Recevoir les commandes sur mon Telegram</h2>
          <p className="muted mt-0">Recevez un message sur votre téléphone à chaque nouvelle commande (numéro, client, téléphone, produits, total, précisions).</p>
          <ol className="steps">
            <li>Dans Telegram, ouvrez <b>@BotFather</b>, envoyez <span className="code">/newbot</span>, choisissez un nom (ex : <i>Springfield Market Alertes</i>) puis un identifiant finissant par <i>bot</i>.</li>
            <li>BotFather vous donne un <b>jeton</b> (ex : <span className="code">123456:ABC-xyz…</span>). Collez-le ci-dessous.</li>
            <li>Ouvrez votre nouveau bot dans Telegram et envoyez-lui <b>« Bonjour »</b> (ou ajoutez-le à un groupe et écrivez dans le groupe).</li>
            <li>Cliquez sur <b>« Détecter ma discussion »</b>, choisissez-la, puis <b>« Envoyer un test »</b>.</li>
          </ol>
          <form onSubmit={saveTg}>
            <div className="field">
              <label htmlFor="tok">Jeton du bot</label>
              <input id="tok" className="input" value={token} onChange={(e) => setToken(e.target.value.trim())} autoComplete="off"
                placeholder={d.telegram.has_token ? `Enregistré : ${d.telegram.token_preview} (laisser vide pour conserver)` : '123456789:AAH…'} />
            </div>
            <div className="row" style={{ marginBottom: 14 }}>
              <button type="button" className="btn btn-sm btn-blue" onClick={detect} disabled={busy === 'detect' || (!token && !d.telegram.has_token)}>
                <Icon name="search" size={18} /> {busy === 'detect' ? 'Recherche…' : 'Détecter ma discussion'}
              </button>
            </div>
            {chats && chats.length > 0 && (
              <div className="field">
                <label>Discussions trouvées pour @{bot}</label>
                {chats.map((c) => (
                  <label key={c.id} className="row" style={{ cursor: 'pointer', fontWeight: 800 }}>
                    <input type="radio" name="chat" checked={d.telegram.chat_id === c.id} onChange={() => setD({ ...d, telegram: { ...d.telegram, chat_id: c.id } })} />
                    {c.name} <span className="muted">({c.id})</span>
                  </label>
                ))}
              </div>
            )}
            <div className="field">
              <label htmlFor="chat">Chat ID</label>
              <input id="chat" className="input" value={d.telegram.chat_id} onChange={(e) => setD({ ...d, telegram: { ...d.telegram, chat_id: e.target.value.trim() } })} placeholder="Rempli automatiquement par la détection" />
            </div>
            <label className="switch" style={{ marginBottom: 16 }}>
              <input type="checkbox" checked={d.telegram.enabled} onChange={(e) => setD({ ...d, telegram: { ...d.telegram, enabled: e.target.checked } })} />
              <span className="track" /> Notifications activées
            </label>
            <Msg where="tg" />
            <div className="row">
              <button className="btn btn-orange" disabled={busy === 'tg'}><Icon name="check" /> Enregistrer</button>
              <button type="button" className="btn btn-white" onClick={test} disabled={busy === 'test' || !d.telegram.has_token}>
                <Icon name="send" /> {busy === 'test' ? 'Envoi…' : 'Envoyer un test'}
              </button>
            </div>
          </form>
        </div>

        <form className="card panel" onSubmit={saveShop} style={{ alignSelf: 'start' }}>
          <h2><Icon name="home" /> Boutique</h2>
          <div className="field">
            <label htmlFor="cur">Devise</label>
            <select id="cur" className="select" value={d.shop.currency} onChange={(e) => setD({ ...d, shop: { ...d.shop, currency: e.target.value } })}>
              {CURRENCIES.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
              {!CURRENCIES.some(([c]) => c === d.shop.currency) && <option value={d.shop.currency}>{d.shop.currency}</option>}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tag">Slogan (bannière d’accueil)</label>
            <input id="tag" className="input" maxLength={200} value={d.shop.tagline} onChange={(e) => setD({ ...d, shop: { ...d.shop, tagline: e.target.value } })} />
          </div>
          <div className="field">
            <label htmlFor="del">Infos livraison / paiement</label>
            <input id="del" className="input" maxLength={200} value={d.shop.delivery_info} onChange={(e) => setD({ ...d, shop: { ...d.shop, delivery_info: e.target.value } })} />
            <span className="hint">Affiché dans le bandeau défilant et le pied de page.</span>
          </div>
          <Msg where="shop" />
          <button className="btn btn-orange" disabled={busy === 'shop'}><Icon name="check" /> Enregistrer</button>
          <p className="muted mt-3" style={{ fontSize: '.85rem' }}>Base de données : <b>{d.mode === 'supabase' ? 'Supabase (en ligne) ✔' : 'locale (test)'}</b></p>
        </form>
      </div>
    </>
  );
}
