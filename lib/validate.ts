import 'server-only';
import { ShopError } from './db';
import { slugify } from './format';
import type { Category, Product } from './types';

const money = (v: unknown) => {
  const n = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};

export function parseProduct(b: any): Omit<Product, 'id' | 'created_at' | 'updated_at'> {
  const name = String(b?.name ?? '').trim().slice(0, 140);
  if (name.length < 2) throw new ShopError('Le nom du produit est obligatoire.');
  const price = money(b.price);
  if (Number.isNaN(price)) throw new ShopError('Prix invalide.');
  const cp = b.compare_price === '' || b.compare_price == null ? null : money(b.compare_price);
  if (cp !== null && Number.isNaN(cp)) throw new ShopError('Ancien prix invalide.');
  const stock = Math.floor(Number(b.stock));
  if (!Number.isFinite(stock) || stock < 0) throw new ShopError('Stock invalide.');
  const images = (Array.isArray(b.images) ? b.images : [])
    .filter((u: unknown) => typeof u === 'string' && (/^https:\/\//.test(u) || u.startsWith('/')))
    .slice(0, 12);
  return {
    name,
    slug: slugify(String(b.slug || name)) || slugify(name),
    description: String(b.description ?? '').slice(0, 5000),
    price,
    compare_price: cp,
    stock,
    category_id: b.category_id ? String(b.category_id) : null,
    images,
    is_active: b.is_active !== false,
    is_featured: Boolean(b.is_featured),
  };
}

export function parseCategory(b: any): Omit<Category, 'id' | 'created_at'> {
  const name = String(b?.name ?? '').trim().slice(0, 60);
  if (name.length < 2) throw new ShopError('Le nom de la catégorie est obligatoire.');
  const color = /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#FFD90F';
  return {
    name,
    slug: slugify(String(b.slug || name)),
    emoji: String(b.emoji || '🛍️').slice(0, 8),
    color,
    position: Math.floor(Number(b.position) || 0),
  };
}
