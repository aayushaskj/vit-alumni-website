// =====================================================================
// GET  /api/events  — list upcoming published events
// POST /api/events  — create event (any signed-in alumnus can create)
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, gte, asc, ilike, sql } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, events, eventRsvps } from '../_lib/db';
import { ok, created, methodNotAllowed, unauthorized, badRequest, serverError } from '../_lib/respond';

const CreateEventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  eventType: z.enum(['meetup', 'reunion', 'webinar', 'workshop']),
  city: z.string().max(80).optional().nullable(),
  venue: z.string().max(200).optional().nullable(),
  isVirtual: z.boolean().optional(),
  meetingUrl: z.string().url().optional().nullable(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional().nullable(),
  maxAttendees: z.number().int().min(1).max(10000).optional().nullable(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    if (req.method === 'GET') {
      const city = (req.query.city as string | undefined)?.trim();
      const type = (req.query.type as string | undefined)?.trim();
      const includeAll = req.query.all === 'true';

      const conds = [eq(events.isPublished, true)];
      if (!includeAll) conds.push(gte(events.startsAt, new Date()));
      if (city) conds.push(ilike(events.city, `%${city}%`));
      if (type) conds.push(eq(events.eventType, type));

      const rows = await db
        .select({
          event: events,
          organizerName: alumniProfiles.fullName,
          organizerPhoto: alumniProfiles.profileImageUrl,
          rsvpCount: sql<number>`(SELECT COUNT(*) FROM ${eventRsvps} WHERE ${eventRsvps.eventId} = ${events.id} AND ${eventRsvps.status} = 'going')`,
        })
        .from(events)
        .leftJoin(alumniProfiles, eq(events.organizerId, alumniProfiles.id))
        .where(and(...conds))
        .orderBy(asc(events.startsAt));

      return ok(
        res,
        rows.map((r) => ({
          ...r.event,
          organizer: { name: r.organizerName, photo: r.organizerPhoto },
          rsvpCount: Number(r.rsvpCount) || 0,
        }))
      );
    }

    if (req.method === 'POST') {
      const parsed = CreateEventSchema.safeParse(req.body);
      if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
        .limit(1);
      if (!me) return badRequest(res, 'Complete your profile first');

      const [event] = await db
        .insert(events)
        .values({
          organizerId: me.id,
          ...parsed.data,
          startsAt: new Date(parsed.data.startsAt),
          endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
          isPublished: true,
        })
        .returning();

      return created(res, event);
    }

    return methodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    return serverError(res, err);
  }
}
