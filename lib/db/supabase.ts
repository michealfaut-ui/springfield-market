import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DB } from './index';
import { ShopError } from './index';
import type { Category, Order, OrderItem, Product } from '../types';
import { randomUUID } from 'crypto';

export const IMAGE_BUCKET = 'product-images';

function num(v: unknown) {
  return v === null || v === undefined ? 0 : Number(v);
}
function toProduct(r: any): Product {
  return {
    ...r,
    price: num(r.price),
    compare_price: r.compare_price === null ? null : num(r.compare_price),
    stock: num(r.stock),
    images: r.images ?? [],
  };
}
function toOrder(r: any): Order {
  const items: OrderItem[] = (r.order_items ?? []).map((i: any) => ({
    ...i,
    unit_price: num(i.unit_price),
    line_total: num(i.line_total),
    quantity: num(i.quantity),
  }));
  const { order_items, ...rest } = r;
  return { ...rest, total: num(r.total), items };
}
function check<T>(res: { data: T | null; error: any }): T {
  if (res.error) {
    console.error('[supabase]', res.error);
    throw new ShopError(res.error.message || 'Erreur base de données', 500);
  }
  return res.data as T;
}

export function supabaseAdapter(): DB {
  // Clé service_role : utilisée UNIQUEMENT côté serveur.
  const sb: SupabaseClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  return {
    mode: 'supabase',

    async listCategories() {
      return check(await sb.from('categories').select('*').order('position').order('name')) as Category[];
    },
    async createCategory(c) {
      return check(await sb.from('categories').insert(c).select().single()) as Category;
    },
    async updateCategory(id, c) {
      const { id: _i, created_at: _c, ...patch } = c;
      return check(await sb.from('categories').update(patch).eq('id', id).select().single()) as Category;
    },
    async deleteCategory(id) {
      check(await sb.from('categories').delete().eq('id', id));
    },

    async listProducts(opts) {
      let q = sb.from('products').select('*').order('created_at', { ascending: false });
      if (opts?.activeOnly) q = q.eq('is_active', true);
      return (check(await q) as any[]).map(toProduct);
    },
    async getProduct(id) {
      const r = check(await sb.from('products').select('*').eq('id', id).maybeSingle());
      return r ? toProduct(r) : null;
    },
    async getProductBySlug(slug) {
      const r = check(await sb.from('products').select('*').eq('slug', slug).maybeSingle());
      return r ? toProduct(r) : null;
    },
    async createProduct(p) {
      const res = await sb.from('products').insert(p).select().single();
      if (res.error?.code === '23505') throw new ShopError('Un produit avec ce lien (slug) existe déjà.');
      return toProduct(check(res));
    },
    async updateProduct(id, p) {
      const { id: _i, created_at: _c, updated_at: _u, ...patch } = p;
      const res = await sb.from('products').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (res.error?.code === '23505') throw new ShopError('Un produit avec ce lien (slug) existe déjà.');
      return toProduct(check(res));
    },
    async deleteProduct(id) {
      check(await sb.from('products').delete().eq('id', id));
    },

    async createOrder(input) {
      // Fonction SQL transactionnelle : vérifie le stock, calcule les prix
      // depuis la base (jamais depuis le navigateur) et décrémente le stock.
      const res = await sb.rpc('create_order', {
        p_customer_name: input.customer_name,
        p_customer_phone: input.customer_phone,
        p_customer_address: input.customer_address,
        p_notes: input.notes,
        p_items: input.items,
      });
      if (res.error) {
        const msg = String(res.error.message || '');
        if (msg.startsWith('SHOP:')) throw new ShopError(msg.slice(5).trim(), 409);
        console.error('[supabase] create_order', res.error);
        throw new ShopError('Impossible d’enregistrer la commande.', 500);
      }
      const order = await this.getOrder(res.data as string);
      if (!order) throw new ShopError('Commande introuvable après création', 500);
      return order;
    },
    async listOrders() {
      const rows = check(await sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false })) as any[];
      return rows.map(toOrder);
    },
    async getOrder(id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      const r = check(await sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle());
      return r ? toOrder(r) : null;
    },
    async updateOrderStatus(id, status) {
      const res = await sb.rpc('set_order_status', { p_order_id: id, p_status: status });
      if (res.error) throw new ShopError(res.error.message, 400);
      const o = await this.getOrder(id);
      return o!;
    },
    async deleteOrder(id) {
      check(await sb.from('orders').delete().eq('id', id));
    },

    async getSetting<T>(key: string) {
      const r = check(await sb.from('settings').select('value').eq('key', key).maybeSingle()) as any;
      return (r?.value ?? null) as T | null;
    },
    async setSetting(key, value) {
      check(await sb.from('settings').upsert({ key, value, updated_at: new Date().toISOString() }));
    },

    async uploadImage(file) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `products/${new Date().getFullYear()}/${randomUUID()}.${ext}`;
      const buf = Buffer.from(await file.arrayBuffer());
      const send = () => sb.storage.from(IMAGE_BUCKET).upload(path, buf, {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: false,
      });
      let res = await send();
      if (res.error && /bucket not found/i.test(res.error.message)) {
        // Premier envoi : on crée le dossier public des photos produits.
        await sb.storage.createBucket(IMAGE_BUCKET, { public: true, fileSizeLimit: 8 * 1024 * 1024 });
        res = await send();
      }
      if (res.error) {
        console.error('[supabase] upload', res.error);
        throw new ShopError('Échec de l’envoi de la photo : ' + res.error.message, 500);
      }
      return sb.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
    },
  };
}
