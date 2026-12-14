# 🍩 SPRINGFIELD MARKET : mettre la boutique en ligne

Ce guide est fait pour quelqu'un qui n'est pas développeur. Comptez **30 à 45 minutes**, sans rien installer sur votre ordinateur.
Tout est **gratuit** pour démarrer : seul le nom de domaine est payant (environ 10 € par an), et il est facultatif.

Vous allez utiliser 3 services :

| Service | À quoi il sert | Prix |
|---|---|---|
| **Supabase** (supabase.com) | La base de données (produits, commandes, clients) et le stockage des photos | Gratuit |
| **GitHub** (github.com) | Le « coffre » où l'on dépose le code du site | Gratuit |
| **Vercel** (vercel.com) | Il fait tourner le site sur Internet et vous donne le lien public | Gratuit |

---

## Étape 1 : créer la base de données (Supabase)

1. Allez sur **https://supabase.com** → **Start your project** → créez un compte (le plus simple : « Continue with GitHub » après l'étape 2, ou avec votre email).
2. Cliquez sur **New project** :
   - **Name** : `springfield-market`
   - **Database password** : cliquez sur *Generate a password* (vous n'en aurez pas besoin ensuite).
   - **Region** : la plus proche de vos clients (par exemple *West EU (Paris)*).
   - Cliquez sur **Create new project** et patientez 1 à 2 minutes.
3. Dans le menu de gauche, ouvrez **SQL Editor** → **New query**.
4. Ouvrez le fichier `supabase/schema.sql` du projet (avec le Bloc-notes, par exemple), **copiez tout**, collez-le dans Supabase, puis cliquez sur **Run**.
   ✅ Vous devez voir « Success. No rows returned ».
5. *(Facultatif, recommandé pour voir tout de suite une boutique remplie)* : faites **New query**, collez le contenu de `supabase/seed.sql` et cliquez sur **Run**. Cela ajoute 5 catégories et 10 produits d'exemple, que vous pourrez modifier ou supprimer depuis votre Dashboard.
6. Récupérez vos 2 clés : menu **Project Settings** (roue dentée) → **API** (ou **Data API** / **API Keys**) :
   - **Project URL** (par exemple `https://abcdxyz.supabase.co`) → c'est votre `SUPABASE_URL`.
   - La clé **`service_role`** (cliquez sur *Reveal*) → c'est votre `SUPABASE_SERVICE_ROLE_KEY`.
     ⚠️ Cette clé est **secrète** : ne la donnez à personne et ne la publiez jamais. Elle ne sera stockée que dans Vercel.

> 🔒 Sécurité : toutes les tables sont verrouillées. Seul le serveur de votre site, grâce à la clé secrète, peut lire ou écrire les données. Un visiteur ne peut jamais voir les commandes ni les coordonnées des autres clients.

---

## Étape 2 : déposer le code sur GitHub

1. Créez un compte sur **https://github.com**.
2. En haut à droite, cliquez sur **+** → **New repository** :
   - **Repository name** : `springfield-market`
   - Cochez **Private** (votre code reste privé).
   - Cliquez sur **Create repository**.
3. Sur la page suivante, cliquez sur le lien **« uploading an existing file »**.
4. Décompressez le fichier `springfield-market.zip`, ouvrez le dossier, **sélectionnez tout son contenu** (les dossiers `app`, `components`, `lib`, `public`, `supabase` et les fichiers) et **glissez-le** dans la page GitHub.
5. Attendez la fin de l'envoi, puis cliquez sur **Commit changes** en bas.

---

## Étape 3 : mettre le site en ligne (Vercel)

1. Allez sur **https://vercel.com** → **Sign Up** → **Continue with GitHub**.
2. Cliquez sur **Add New… → Project**, puis sur **Import** à côté de `springfield-market`.
3. Avant de cliquer sur Deploy, ouvrez **Environment Variables** et ajoutez ces lignes (une par une : *Key* à gauche, *Value* à droite) :

| Key | Value |
|---|---|
| `SUPABASE_URL` | votre Project URL Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | votre clé `service_role` |
| `ADMIN_EMAIL` | **votre** email (identifiant du Dashboard) |
| `ADMIN_PASSWORD` | un mot de passe **long et unique** (12 caractères minimum) |
| `SESSION_SECRET` | une longue suite aléatoire de 40 caractères ou plus (tapez n'importe quoi au clavier, par exemple `k8Pz2…`) |
| `NEXT_PUBLIC_TIMEZONE` | votre fuseau horaire : `Europe/Paris`, `Africa/Abidjan`, `Africa/Dakar`, `America/Montreal`… |
| `SHOP_ACCESS_CODE` | *(facultatif)* rend la boutique privée, accessible uniquement par lien : voir l'étape 5 bis |

4. Cliquez sur **Deploy** et patientez 1 à 2 minutes. 🎉
5. Vercel affiche votre site avec une adresse du type **`https://springfield-market.vercel.app`**.
   **👉 C'est le lien public à partager avec vos clients** (WhatsApp, Instagram, Facebook, SMS…).
6. *(Recommandé)* Ajoutez aussi la variable `NEXT_PUBLIC_SITE_URL` avec ce lien (par exemple `https://springfield-market.vercel.app`) : il sert au bouton « ouvrir la commande » dans les messages Telegram. Ensuite : **Deployments → ⋯ → Redeploy**.

> ℹ️ Après chaque modification des *Environment Variables*, faites **Redeploy** pour qu'elles soient prises en compte.

---

## Étape 4 : votre Dashboard

- Adresse : **`https://votre-site/admin`** (par exemple `https://springfield-market.vercel.app/admin`).
- Connectez-vous avec `ADMIN_EMAIL` et `ADMIN_PASSWORD`.
- Les clients n'ont **aucun lien** vers cette page. Même s'ils devinent l'adresse, ils tombent sur la page de connexion. Après 5 mauvais mots de passe, la connexion est bloquée 15 minutes.

Depuis le Dashboard, vous pouvez :

Sur la page d'accueil du Dashboard, 4 grands boutons : **Ajouter un produit**, **Commandes**, **Mes produits**, **Telegram**.

| Menu | Ce que vous pouvez faire |
|---|---|
| **Accueil** | Les 4 grands boutons, le chiffre d'affaires, les commandes du jour, le graphique des ventes, les stocks faibles |
| **Commandes** | Chaque commande dans une carte (client, téléphone, produits, total). Touchez une carte pour voir le détail, appeler le client (ou WhatsApp, SMS) et changer le statut |
| **Mes produits** | Une carte par produit : stock avec − / +, interrupteur « En vente », boutons **Modifier** et **Supprimer** |
| **Rayons** | Créer, renommer, icône, couleur, ordre d'affichage |
| **Clients** | Liste des clients avec téléphone, adresse, nombre de commandes et total dépensé |
| **Réglages · Telegram** | Votre **lien Telegram pour les clients**, la devise, le slogan, les infos de livraison, la réception des commandes sur Telegram |

**Ajouter un produit :** touchez **📷 Ajouter des photos** (galerie ou appareil photo), puis remplissez le nom, le prix et la quantité. Touchez **Enregistrer**. Le reste est facultatif.

💡 **À savoir**
- Les photos du téléphone, y compris celles de l'iPhone (format HEIC), sont converties et réduites automatiquement avant l'envoi. Elles s'affichent vite chez vos clients.
- Passer une commande en **Annulée** remet automatiquement les articles en stock.
- Un produit à **stock 0** s'affiche « Épuisé » et ne peut plus être commandé.
- Pensez à supprimer ou remplacer les produits d'exemple avant d'annoncer la boutique.

---

## Étape 4 bis : le bouton Telegram pour vos clients (1 minute)

Dashboard → **Réglages · Telegram** → la case bleue **« Votre lien Telegram pour les clients »**. Mettez votre pseudo (ex : `@monpseudo`) ou votre lien `t.me/...`, puis touchez **Enregistrer**.

Ce que voient alors vos clients :
- un **bouton bleu Telegram** en bas à droite de toutes les pages ;
- **« Commander sur Telegram »** sur chaque produit, avec un message déjà écrit (nom du produit et prix) ;
- **« Envoyer mon panier sur Telegram »** dans le panier, avec la liste des articles et le total.

Votre pseudo se trouve dans Telegram → Réglages → « Nom d'utilisateur ». Pour retirer le bouton, videz la case et enregistrez.

---

## Étape 5 : connecter Telegram (5 minutes)

1. Sur votre téléphone, ouvrez Telegram et cherchez **@BotFather** (avec le badge bleu officiel).
2. Envoyez-lui `/newbot`.
   - Nom du bot : `Springfield Market Alertes`
   - Identifiant : quelque chose qui finit par `bot`, par exemple `springfield_market_alertes_bot`
3. BotFather vous répond avec un **jeton** qui ressemble à `7123456789:AAH4x…`. Copiez-le.
4. Cliquez sur le lien de votre nouveau bot (`t.me/…`), appuyez sur **Démarrer**, puis envoyez-lui **« Bonjour »**.
   *(Pour que plusieurs personnes reçoivent les commandes : créez un groupe Telegram, ajoutez-y le bot et écrivez un message dans le groupe.)*
5. Dans votre Dashboard → **Réglages & Telegram** :
   - collez le jeton,
   - cliquez sur **Détecter ma discussion**, puis choisissez votre nom (ou le groupe),
   - activez **Notifications activées**,
   - cliquez sur **Enregistrer**, puis sur **Envoyer un test**.
6. ✅ Vous recevez « Bravo ! Les notifications de commandes sont bien connectées ».

À chaque commande, vous recevrez :

```
🍩 NOUVELLE COMMANDE SM-1042
🕒 14 déc. 2026, 15:42

👤 Client : Lisa Martin
📞 Téléphone : +33 6 11 22 33 44
📍 Adresse : 742 rue des Lilas, Lyon

🛒 Produits :
• Donut Géant Glaçage Rose × 2 : 9,80 €
• T-shirt « Bienvenue à Springfield » × 1 : 24,90 €

💰 TOTAL : 34,70 €

📝 Précisions : Taille M, sonner 2 fois
🔗 https://votre-site/admin/commandes/…
```

---

## Étape 5 bis : boutique privée, accessible uniquement par lien (facultatif)

Si vous voulez que **seules les personnes à qui vous envoyez le lien** puissent voir la boutique et commander :

1. Dans Vercel → **Settings → Environment Variables**, ajoutez :
   - Key : `SHOP_ACCESS_CODE`
   - Value : un code long et impossible à deviner, par exemple `donut-K7xQ2-mP94z` (lettres, chiffres et tirets)
2. Faites **Deployments → ⋯ → Redeploy**.
3. Dans votre Dashboard → **Réglages & Telegram**, le cadre **« Accès à la boutique »** affiche votre lien secret, par exemple :
   `https://springfield-market.vercel.app/?acces=donut-K7xQ2-mP94z`
   Copiez-le et envoyez-le à vos clients.

Ce qui se passe ensuite :
- **Sans le lien**, on ne voit qu'une page « Boutique privée 🔒 » : ni les produits, ni les prix, et aucune commande n'est possible.
- **Avec le lien**, le client entre, et son appareil reste autorisé pendant 1 an (il peut revenir par l'adresse normale).
- Le site est **exclu de Google** et des autres moteurs de recherche.
- **Pour couper l'accès** à tous les anciens liens, changez `SHOP_ACCESS_CODE` puis faites **Redeploy**. Envoyez le nouveau lien aux clients que vous gardez.
- Vous, une fois connecté au Dashboard, voyez toujours la boutique.

> 🛡️ **Votre vie privée** : avec Vercel et Supabase, votre adresse IP personnelle (celle de votre box ou de votre téléphone) n'apparaît **nulle part**. Les visiteurs ne voient que les serveurs de Vercel. Rien ne tourne chez vous.

---

## Étape 6 : un nom de domaine (facultatif)

Une adresse comme `springfield-market.fr` fait plus « vraie marque » que `.vercel.app`.

**Idées de noms** (leur disponibilité est à vérifier, voir ci-dessous) :
- `springfield-market.fr` / `springfield-market.com`
- `springfieldmarket.shop` / `springfield-market.store`
- `springfield-market.ci`, `.sn`, `.ma`… si vous vendez dans un pays précis

**Comment faire :**
1. Dans Vercel : votre projet → **Settings → Domains**. Tapez le nom voulu : Vercel indique s'il est libre et peut l'acheter pour vous. C'est le plus simple, car tout se règle automatiquement.
2. Ou bien achetez-le chez **OVHcloud**, **Gandi**, **Namecheap**…, puis ajoutez-le dans **Settings → Domains** de Vercel et recopiez chez votre registraire les 2 lignes DNS indiquées par Vercel (une ligne `A` et une ligne `CNAME`). Le domaine fonctionne en quelques minutes à quelques heures, avec le cadenas HTTPS automatique.
3. Mettez ensuite à jour `NEXT_PUBLIC_SITE_URL` avec la nouvelle adresse, puis faites **Redeploy**.

⚠️ **Avant d'acheter, vérifiez les marques** : « Springfield » est aussi le nom d'une enseigne de vêtements connue. Faites une recherche gratuite sur **data.inpi.fr** (France) ou **euipo.europa.eu** (Europe). Si vous vendez des vêtements, préférez une variante distinctive (par exemple « Springfield Market Donuts »). De même, ne vendez pas d'articles reprenant les personnages ou logos officiels de la série sans licence.

---

## Questions fréquentes

**Les données sont-elles conservées ?** Oui. Tout est enregistré dans Supabase, pas dans le navigateur. Seul le panier en cours est gardé sur le téléphone du client, jusqu'à la commande.

**Mes clients peuvent-ils commander depuis n'importe quel appareil ?** Oui : téléphone, tablette ou ordinateur, il suffit du lien.

**Comment changer mon mot de passe admin ?** Dans Vercel → Settings → Environment Variables, modifiez `ADMIN_PASSWORD`, puis faites **Redeploy**.

**Supabase gratuit a-t-il des limites ?** Le plan gratuit suffit largement pour démarrer (500 Mo de données, 1 Go de photos). Un projet gratuit **sans aucune visite pendant 7 jours** est mis en pause : il suffit de le réactiver dans Supabase. Dès que la boutique a du trafic régulier, ce n'est plus un souci.

**Comment sauvegarder mes commandes ?** Dashboard → Commandes → **Exporter (Excel)**.
