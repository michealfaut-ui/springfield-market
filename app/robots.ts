import type { MetadataRoute } from 'next';
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  // Boutique privée ou Dashboard : jamais indexés par Google & co.
  if (process.env.SHOP_ACCESS_CODE) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/commande'] } };
}
