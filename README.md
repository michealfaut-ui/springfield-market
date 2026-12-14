# 🍩 SPRINGFIELD MARKET

Boutique en ligne cartoon : catalogue, panier, commandes, Dashboard administrateur, notifications Telegram.

👉 **Pour la mise en ligne, suivez [GUIDE-MISE-EN-LIGNE.md](./GUIDE-MISE-EN-LIGNE.md).**

## Technique
- **Next.js 15** (App Router) + React 19 + TypeScript, hébergé sur **Vercel**
- **Supabase** : PostgreSQL (RLS activé, aucun accès public) et Storage (photos)
- Commande transactionnelle en SQL (`create_order`) : prix relus en base, stock vérifié et verrouillé, aucune survente
- Admin : identifiants en variables d'environnement, session JWT signée en cookie httpOnly, middleware + vérification dans chaque route
- Telegram Bot API pour les notifications de commande

## Structure
```
app/(shop)/        boutique publique (accueil, boutique, produit, panier, confirmation)
app/admin/         Dashboard (protégé)
app/api/           API : commandes publiques + /api/admin/* protégées
lib/db/            accès aux données (supabase.ts en production, local.ts pour tester sans Supabase)
supabase/          schema.sql (à exécuter) + seed.sql (exemples, facultatif)
components/Art.tsx illustrations originales (logo, bannière, décor)
```

## Développement local
```bash
npm install
cp .env.example .env.local   # sans Supabase : mode test local (fichier .data/db.json)
npm run dev                  # http://localhost:3000  ·  admin : /admin
```
Sans variables `ADMIN_*` en développement, les identifiants de test sont `admin@springfield.local` / `donut123` (désactivés en production).
