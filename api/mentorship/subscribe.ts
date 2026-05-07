// =====================================================================
// POST /api/mentorship/subscribe — public email signup for mentorship updates
// =====================================================================
// No auth required — this is a "Notify me when launched" form.
// We store these as basic notifications + an email list table.
// For now, we re-use mentorship_profiles.bio to track interest.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { sql } from 'drizzle-orm';
import { db } from '../_lib/db';
import { ok, methodNotAllowed, badRequest, conflict, serverError } from '../_lib/respond';

const SubscribeSchema = z.object({
  email: z.string().email().max(160),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const parsed = SubscribeSchema.safeParse(req.body);
  if (!parsed.success) return badRequest(res, 'Invalid email');

  const email = parsed.data.email.toLowerCase().trim();

  try {
    // Use a tiny dedicated table for prelaunch interest list.
    // Created here via raw SQL on first call so we don't need a migration.
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS mentorship_interest (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    try {
      await db.execute(sql`INSERT INTO mentorship_interest (email) VALUES (${email})`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('duplicate') || msg.includes('unique')) {
        return conflict(res, 'Email already subscribed');
      }
      throw e;
    }

    return ok(res, { success: true });
  } catch (err) {
    return serverError(res, err);
  }
}
