// Neon serverless DB client + Drizzle ORM
// Server-side only — never import this from a Client Component.

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

let _db: ReturnType<typeof drizzle> | null = null;

function getDb() {
  if (_db) return _db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set. Add it to your environment variables.');
  }
  const sql = neon(url);
  _db = drizzle(sql, { schema });
  return _db;
}

// Proxy so callers can use `db.select()...` like before but the actual
// client is created lazily on first use (avoids build-time crashes).
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const real = getDb();
    const value = (real as Record<string | symbol, unknown>)[prop as string];
    return typeof value === 'function' ? value.bind(real) : value;
  },
});

export * from './schema';
