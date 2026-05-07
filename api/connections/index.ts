// =====================================================================
// GET  /api/connections    — my connections (sent + received + accepted)
// POST /api/connections    — request a new connection
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq, or, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, connections, notifications } from '../_lib/db';
import { ok, created, methodNotAllowed, unauthorized, badRequest, conflict, serverError } from '../_lib/respond';

const RequestSchema = z.object({
  recipientId: z.string().uuid(),
  message: z.string().max(500).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Complete your profile first');

    if (req.method === 'GET') {
      const filter = (req.query.status as string | undefined) || 'all';
      const baseCond = or(eq(connections.requesterId, me.id), eq(connections.recipientId, me.id))!;
      const cond = filter === 'all' ? baseCond : and(baseCond, eq(connections.status, filter))!;

      const rows = await db
        .select()
        .from(connections)
        .where(cond)
        .orderBy(desc(connections.createdAt));

      return ok(res, rows);
    }

    if (req.method === 'POST') {
      const parsed = RequestSchema.safeParse(req.body);
      if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

      if (parsed.data.recipientId === me.id) {
        return badRequest(res, "You can't connect with yourself");
      }

      // Check for duplicate (in either direction)
      const existing = await db
        .select()
        .from(connections)
        .where(
          or(
            and(eq(connections.requesterId, me.id), eq(connections.recipientId, parsed.data.recipientId)),
            and(eq(connections.requesterId, parsed.data.recipientId), eq(connections.recipientId, me.id))
          )!
        )
        .limit(1);

      if (existing.length) return conflict(res, 'Connection request already exists');

      const [conn] = await db
        .insert(connections)
        .values({
          requesterId: me.id,
          recipientId: parsed.data.recipientId,
          message: parsed.data.message,
        })
        .returning();

      // Notify recipient
      await db.insert(notifications).values({
        recipientId: parsed.data.recipientId,
        actorId: me.id,
        type: 'connection',
        title: `${me.name} wants to connect`,
        body: parsed.data.message || 'Tap to view their profile',
        link: '/connections',
      });

      return created(res, conn);
    }

    return methodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    return serverError(res, err);
  }
}
