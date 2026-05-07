// =====================================================================
// GET   /api/notifications      — list my notifications
// PATCH /api/notifications      — mark all as read
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq, and, desc } from 'drizzle-orm';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, notifications } from '../_lib/db';
import { ok, methodNotAllowed, unauthorized, badRequest, serverError } from '../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Profile not found');

    if (req.method === 'GET') {
      const limit = Math.min(Number(req.query.limit) || 50, 100);
      const rows = await db
        .select()
        .from(notifications)
        .where(eq(notifications.recipientId, me.id))
        .orderBy(desc(notifications.createdAt))
        .limit(limit);
      return ok(res, rows);
    }

    if (req.method === 'PATCH') {
      // Mark all unread as read
      await db
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(and(eq(notifications.recipientId, me.id), eq(notifications.isRead, false)));

      return ok(res, { success: true });
    }

    return methodNotAllowed(res, ['GET', 'PATCH']);
  } catch (err) {
    return serverError(res, err);
  }
}
