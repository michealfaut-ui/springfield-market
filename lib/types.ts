export type Category = {
  id: string;
  name: string;
  slug: string;
  emoji: string;
  color: string;
  position: number;
  created_at?: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_price: number | null;
  stock: number;
  category_id: string | null;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
};

export const ORDER_STATUSES = [
  'nouvelle',
  'confirmee',
  'preparation',
  'expediee',
  'livree',
  'annulee',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: 'Nouvelle',
  confirmee: 'Confirmée',
  preparation: 'En préparation',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export type OrderItem = {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type Order = {
  id: string;
  number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  notes: string | null;
  total: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
};

export type NewOrderInput = {
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  notes: string | null;
  items: { product_id: string; quantity: number }[];
};

export type ShopSettings = {
  currency: string; // code ISO: EUR, XOF, USD, CAD...
  tagline: string;
  delivery_info: string;
  contact_telegram: string; // lien t.me affiché aux clients ('' = aucun)
};

export type TelegramSettings = {
  enabled: boolean;
  bot_token: string;
  chat_id: string;
};
