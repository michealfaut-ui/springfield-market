import 'server-only';
import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import type { DB } from './index';
import { ShopError } from './index';
import type { Category, Order, Product } from '../types';
import { seedCategories, seedProducts } from '../seed';

/**
 * Base locale (fichier JSON) — UNIQUEMENT pour développer/tester sur un ordinateur
 * sans Supabase. En production (Vercel), configurez Supabase : ce mode est désactivé.
 */
type Data = {
  categories: Category[];
  products: Product[];
  orders: Order[];
  settings: Record<string, unknown>;
  seq: number;
};

const DIR = path.join(process.cwd(), '.data');
const FILE = path.join(DIR, 'db.json');
const UPLOADS = path.join(process.cwd(), '.data', 'uploads');

let lock: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = lock.then(fn, fn);
  lock = run.catch(() => undefined);
  return run;
}

function seed(): Data {
  const now = Date.now();
  const categories: Category[] = seedCategories.map((c) => ({ ...c, id: randomUUID(), created_at: new Date().toISOString() }));
  const products: Product[] = seedProducts.map((p, i) => ({
    id: randomUUID(),
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compare_price: p.compare_price,
    stock: p.stock,
    category_id: categories.find((c) => c.slug === p.cat)?.id ?? null,
    images: p.images,
    is_active: true,
    is_featured: p.featured,
    created_at: new Date(now - i * 60000).toISOString(),
    updated_at: new Date(now - i * 60000).toISOString(),
  }));
  return { categories, products, orders: [], settings: {}, seq: 1000 };
}

let seeding: Promise<Data> | null = null;
async function read(): Promise<Data> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    // Première utilisation : une seule création des données de démo, même si plusieurs requêtes arrivent ensemble
    seeding ??= (async () => { const d = seed(); await write(d); return d; })();
    return seeding;
  }
}
async function write(d: Data) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(d, null, 2));
  await fs.rename(tmp, FILE);
}
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export function localAdapter(): DB {
  if (process.env.VERCEL) {
    throw new Error('Supabase n’est pas configuré : ajoutez SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans Vercel.');
  }
  return {
    mode: 'local',

    async listCategories() {
      const d = await read();
      return d.categories.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
    },
    createCategory: (c) => withLock(async () => {
      const d = await read();
      if (d.categories.some((x) => x.slug === c.slug)) throw new ShopError('Cette catégorie existe déjà.');
      const cat = { ...c, id: randomUUID(), created_at: new Date().toISOString() };
      d.categories.push(cat);
      await write(d);
      return cat;
    }),
    updateCategory: (id, c) => withLock(async () => {
      const d = await read();
      const i = d.categories.findIndex((x) => x.id === id);
      if (i < 0) throw new ShopError('Catégorie introuvable', 404);
      d.categories[i] = { ...d.categories[i], ...c, id };
      await write(d);
      return d.categories[i];
    }),
    deleteCategory: (id) => withLock(async () => {
      const d = await read();
      d.categories = d.categories.filter((x) => x.id !== id);
      d.products.forEach((p) => { if (p.category_id === id) p.category_id = null; });
      await write(d);
    }),

    async listProducts(opts) {
      const d = await read();
      return d.products
        .filter((p) => !opts?.activeOnly || p.is_active)
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));
    },
    async getProduct(id) {
      return (await read()).products.find((p) => p.id === id) ?? null;
    },
    async getProductBySlug(slug) {
      return (await read()).products.find((p) => p.slug === slug) ?? null;
    },
    createProduct: (p) => withLock(async () => {
      const d = await read();
      if (d.products.some((x) => x.slug === p.slug)) throw new ShopError('Un produit avec ce lien (slug) existe déjà.');
      const now = new Date().toISOString();
      const prod = { ...p, id: randomUUID(), created_at: now, updated_at: now };
      d.products.push(prod);
      await write(d);
      return prod;
    }),
    updateProduct: (id, p) => withLock(async () => {
      const d = await read();
      const i = d.products.findIndex((x) => x.id === id);
      if (i < 0) throw new ShopError('Produit introuvable', 404);
      if (p.slug && d.products.some((x) => x.slug === p.slug && x.id !== id)) throw new ShopError('Un produit avec ce lien (slug) existe déjà.');
      d.products[i] = { ...d.products[i], ...p, id, updated_at: new Date().toISOString() };
      await write(d);
      return d.products[i];
    }),
    deleteProduct: (id) => withLock(async () => {
      const d = await read();
      d.products = d.products.filter((x) => x.id !== id);
      d.orders.forEach((o) => o.items.forEach((it) => { if (it.product_id === id) it.product_id = null; }));
      await write(d);
    }),

    createOrder: (input) => withLock(async () => {
      const d = await read();
      const work = clone(d);
      const items = [];
      let total = 0;
      for (const line of input.items) {
        const p = work.products.find((x) => x.id === line.product_id);
        if (!p || !p.is_active) throw new ShopError('Un produit de votre panier n’est plus disponible.', 409);
        if (p.stock < line.quantity) throw new ShopError(`Stock insuffisant pour « ${p.name} » (reste ${p.stock}).`, 409);
        p.stock -= line.quantity;
        const line_total = Math.round(p.price * line.quantity * 100) / 100;
        total += line_total;
        items.push({ id: randomUUID(), product_id: p.id, product_name: p.name, unit_price: p.price, quantity: line.quantity, line_total });
      }
      work.seq += 1;
      const order: Order = {
        id: randomUUID(),
        number: `SM-${work.seq}`,
        customer_name: input.customer_name,
        customer_phone: input.customer_phone,
        customer_address: input.customer_address,
        notes: input.notes,
        total: Math.round(total * 100) / 100,
        status: 'nouvelle',
        created_at: new Date().toISOString(),
        items,
      };
      work.orders.unshift(order);
      await write(work);
      return order;
    }),
    async listOrders() {
      return (await read()).orders;
    },
    async getOrder(id) {
      return (await read()).orders.find((o) => o.id === id) ?? null;
    },
    updateOrderStatus: (id, status) => withLock(async () => {
      const d = await read();
      const o = d.orders.find((x) => x.id === id);
      if (!o) throw new ShopError('Commande introuvable', 404);
      // Annulation : on remet les articles en stock ; ré-activation : on les retire.
      if (status === 'annulee' && o.status !== 'annulee') {
        o.items.forEach((it) => { const p = d.products.find((x) => x.id === it.product_id); if (p) p.stock += it.quantity; });
      } else if (status !== 'annulee' && o.status === 'annulee') {
        o.items.forEach((it) => { const p = d.products.find((x) => x.id === it.product_id); if (p) p.stock = Math.max(0, p.stock - it.quantity); });
      }
      o.status = status;
      await write(d);
      return o;
    }),
    deleteOrder: (id) => withLock(async () => {
      const d = await read();
      d.orders = d.orders.filter((x) => x.id !== id);
      await write(d);
    }),

    async getSetting<T>(key: string) {
      return ((await read()).settings[key] ?? null) as T | null;
    },
    setSetting: (key, value) => withLock(async () => {
      const d = await read();
      d.settings[key] = value;
      await write(d);
    }),

    async uploadImage(file) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      await fs.mkdir(UPLOADS, { recursive: true });
      const name = `${randomUUID()}.${ext}`;
      await fs.writeFile(path.join(UPLOADS, name), Buffer.from(await file.arrayBuffer()));
      return `/uploads/${name}`;
    },
  };
}
