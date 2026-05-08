// =====================================================================
// GET /api/events/[id] — single event with organizer + rsvp count + my rsvp
// Public. If signed in, also returns the caller's own RSVP status.
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, events, eventRsvps } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const [row] = await db
      .select({
        event: events,
        organizerName: alumniProfiles.fullName,
        organizerPhoto: alumniProfiles.profileImageUrl,
        organizerCompany: alumniProfiles.currentCompany,
        organizerPosition: alumniProfiles.currentPosition,
        organizerBatch: alumniProfiles.batchYear,
        organizerCampus: alumniProfiles.campus,
        rsvpCount: sql<number>`(SELECT COUNT(*) FROM ${eventRsvps} WHERE ${eventRsvps.eventId} = ${events.id} AND ${eventRsvps.status} = 'going')`,
      })
      .from(events)
      .leftJoin(alumniProfiles, eq(events.organizerId, alumniProfiles.id))
      .where(eq(events.id, params.id))
      .limit(1);

    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // If signed in, look up caller's own RSVP for this event
    let myRsvp: string | null = null;
    const { userId } = await auth();
    if (userId) {
      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, userId))
        .limit(1);
      if (me) {
        const [mine] = await db
          .select({ status: eventRsvps.status })
          .from(eventRsvps)
          .where(and(eq(eventRsvps.eventId, row.event.id), eq(eventRsvps.alumniId, me.id)))
          .limit(1);
        if (mine) myRsvp = mine.status;
      }
    }

    // Strip seed token if present
    const cleanedDescription = row.event.description?.replace(/\s*\[seed:[a-z0-9-]+\]\s*$/i, '').trim() || null;

    return NextResponse.json({
      ...row.event,
      description: cleanedDescription,
      organizer: {
        name: row.organizerName,
        photo: row.organizerPhoto,
        company: row.organizerCompany,
        position: row.organizerPosition,
        batch: row.organizerBatch,
        campus: row.organizerCampus,
      },
      rsvpCount: Number(row.rsvpCount) || 0,
      myRsvp,
    });
  } catch (err) {
    console.error('GET /api/events/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
