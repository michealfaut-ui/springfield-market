import 'server-only';
import { NextResponse } from 'next/server';
import { ShopError } from './db';

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function handle(fn: () => Promise<Response>) {
  return fn().catch((e: unknown) => {
    if (e instanceof ShopError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 });
  });
}

export function str(v: unknown, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
