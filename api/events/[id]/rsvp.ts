// =====================================================================
// POST /api/events/[id]/rsvp — RSVP to an event (going | maybe | not_going)
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../../_lib/auth';
import { db, alumniProfiles, events, eventRsvps } from '../../_lib/db';
import { ok, methodNotAllowed, unauthorized, badRequest, notFound, serverError } from '../../_lib/respond';

const RsvpSchema = z.object({
  status: z.enum(['going', 'maybe', 'not_going']),
  notes: z.string().max(500).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  const eventId = req.query.id as string;
  if (!eventId) return notFound(res);

  const parsed = RsvpSchema.safeParse(req.body);
  if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Complete your profile first');

    const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    if (!event) return notFound(res, 'Event not found');

    // Upsert RSVP
    const [rsvp] = await db
      .insert(eventRsvps)
      .values({
        eventId,
        alumniId: me.id,
        status: parsed.data.status,
        notes: parsed.data.notes,
      })
      .onConflictDoUpdate({
        target: [eventRsvps.eventId, eventRsvps.alumniId],
        set: { status: parsed.data.status, notes: parsed.data.notes },
      })
      .returning();

    return ok(res, rsvp);
  } catch (err) {
    return serverError(res, err);
  }
}
