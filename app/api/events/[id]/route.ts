// GET /api/events/[id] — single event with organizer + rsvp count + my rsvp.
// Unpublished events 404 for everyone except the organizer. meetingUrl is
// only returned to the organizer or attendees RSVP'd going/maybe.

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, events, eventRsvps } from '@/db/schema';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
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

    let myRsvp: string | null = null;
    let isOrganizer = false;
    const { userId } = await auth();
    if (userId) {
      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, userId))
        .limit(1);
      if (me) {
        isOrganizer = me.id === row.event.organizerId;
        const [mine] = await db
          .select({ status: eventRsvps.status })
          .from(eventRsvps)
          .where(and(eq(eventRsvps.eventId, row.event.id), eq(eventRsvps.alumniId, me.id)))
          .limit(1);
        if (mine) myRsvp = mine.status;
      }
    }

    if (!row.event.isPublished && !isOrganizer) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const canSeeMeetingUrl = isOrganizer || myRsvp === 'going' || myRsvp === 'maybe';
    const { meetingUrl, ...event } = row.event;

    return NextResponse.json({
      ...event,
      meetingUrl: canSeeMeetingUrl ? meetingUrl : null,
      description: event.description?.replace(/\s*\[seed:[a-z0-9-]+\]\s*$/i, '').trim() || null,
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
      isOrganizer,
    });
  } catch (err) {
    console.error('GET /api/events/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
