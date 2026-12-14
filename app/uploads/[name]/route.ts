import fs from 'fs/promises';
import path from 'path';

// Sert les photos envoyées en mode test local (en production, elles sont sur Supabase Storage).
const TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };

export async function GET(_: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!/^[0-9a-f-]{36}\.[a-z0-9]+$/.test(name)) return new Response('Not found', { status: 404 });
  const ext = name.split('.').pop()!;
  try {
    const buf = await fs.readFile(path.join(process.cwd(), '.data', 'uploads', name));
    return new Response(buf, { headers: { 'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
