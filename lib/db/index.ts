import 'server-only';
import type {
  Category, NewOrderInput, Order, OrderStatus, Product,
} from '../types';
import { supabaseAdapter } from './supabase';
import { localAdapter } from './local';

export interface DB {
  mode: 'supabase' | 'local';
  // Catégories
  listCategories(): Promise<Category[]>;
  createCategory(c: Omit<Category, 'id' | 'created_at'>): Promise<Category>;
  updateCategory(id: string, c: Partial<Category>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  // Produits
  listProducts(opts?: { activeOnly?: boolean }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  createProduct(p: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product>;
  updateProduct(id: string, p: Partial<Product>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  // Commandes
  createOrder(input: NewOrderInput): Promise<Order>;
  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
  deleteOrder(id: string): Promise<void>;
  // Réglages (clé/valeur)
  getSetting<T>(key: string): Promise<T | null>;
  setSetting<T>(key: string, value: T): Promise<void>;
  // Images
  uploadImage(file: File): Promise<string>;
}

export class ShopError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let instance: DB | null = null;
export function db(): DB {
  if (!instance) instance = isSupabaseConfigured() ? supabaseAdapter() : localAdapter();
  return instance;
}
