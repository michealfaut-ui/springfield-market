-- =====================================================================
--  SPRINGFIELD MARKET — schéma de base de données Supabase
--  À exécuter UNE fois dans Supabase : SQL Editor > New query > Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Catégories ----------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  emoji       text not null default '🛍️',
  color       text not null default '#FFD90F',
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Produits ----------
create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           text not null unique,
  description    text not null default '',
  price          numeric(12,2) not null check (price >= 0),
  compare_price  numeric(12,2) check (compare_price is null or compare_price >= 0),
  stock          integer not null default 0 check (stock >= 0),
  category_id    uuid references public.categories(id) on delete set null,
  images         text[] not null default '{}',
  is_active      boolean not null default true,
  is_featured    boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

-- ---------- Commandes ----------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  number            text not null unique default ('SM-' || nextval('public.order_number_seq')),
  customer_name     text not null,
  customer_phone    text not null,
  customer_address  text,
  notes             text,
  total             numeric(12,2) not null default 0,
  status            text not null default 'nouvelle'
                    check (status in ('nouvelle','confirmee','preparation','expediee','livree','annulee')),
  created_at        timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  product_id    uuid references public.products(id) on delete set null,
  product_name  text not null,
  unit_price    numeric(12,2) not null,
  quantity      integer not null check (quantity > 0),
  line_total    numeric(12,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------- Réglages (Telegram, boutique) ----------
create table if not exists public.settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

-- =====================================================================
--  SÉCURITÉ : RLS activé partout, AUCUNE politique publique.
--  => les clés publiques (anon) ne peuvent rien lire ni écrire.
--  Seul le serveur du site (clé service_role, secrète) accède aux données.
-- =====================================================================
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.settings    enable row level security;

-- =====================================================================
--  Création de commande TRANSACTIONNELLE
--  - prix relus en base (le navigateur ne peut pas tricher)
--  - stock vérifié et décrémenté de façon atomique (verrou de ligne)
-- =====================================================================
create or replace function public.create_order(
  p_customer_name    text,
  p_customer_phone   text,
  p_customer_address text,
  p_notes            text,
  p_items            jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
  v_product  public.products%rowtype;
  v_qty      integer;
  v_total    numeric(12,2) := 0;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'SHOP: Votre panier est vide.';
  end if;

  insert into public.orders (customer_name, customer_phone, customer_address, notes)
  values (p_customer_name, p_customer_phone, nullif(p_customer_address, ''), nullif(p_notes, ''))
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 or v_qty > 999 then
      raise exception 'SHOP: Quantité invalide.';
    end if;

    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and is_active
      for update;
    if not found then
      raise exception 'SHOP: Un produit de votre panier n’est plus disponible.';
    end if;
    if v_product.stock < v_qty then
      raise exception 'SHOP: Stock insuffisant pour « % » (reste %).', v_product.name, v_product.stock;
    end if;

    update public.products set stock = stock - v_qty where id = v_product.id;

    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
    values (v_order_id, v_product.id, v_product.name, v_product.price, v_qty, v_product.price * v_qty);

    v_total := v_total + v_product.price * v_qty;
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

-- Changement de statut : une annulation remet les articles en stock.
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old text;
begin
  select status into v_old from public.orders where id = p_order_id for update;
  if not found then raise exception 'Commande introuvable'; end if;

  if p_status = 'annulee' and v_old <> 'annulee' then
    update public.products p set stock = p.stock + oi.quantity
      from public.order_items oi where oi.order_id = p_order_id and oi.product_id = p.id;
  elsif p_status <> 'annulee' and v_old = 'annulee' then
    update public.products p set stock = greatest(0, p.stock - oi.quantity)
      from public.order_items oi where oi.order_id = p_order_id and oi.product_id = p.id;
  end if;

  update public.orders set status = p_status where id = p_order_id;
end;
$$;

-- Ces fonctions ne sont appelables que par le serveur (service_role).
revoke all on function public.create_order(text,text,text,text,jsonb) from public, anon, authenticated;
revoke all on function public.set_order_status(uuid,text) from public, anon, authenticated;
grant execute on function public.create_order(text,text,text,text,jsonb) to service_role;
grant execute on function public.set_order_status(uuid,text) to service_role;

-- =====================================================================
--  Stockage des photos produits (bucket public en lecture seule)
-- =====================================================================
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('product-images', 'product-images', true, 8388608,
            array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
    on conflict (id) do nothing;
  end if;
end $$;
-- (Si besoin, le site crée aussi ce bucket automatiquement au premier envoi de photo.)
