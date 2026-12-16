import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, gte, asc, ilike, sql, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, events, eventRsvps } from '@/db/schema';

export const dynamic = 'force-dynamic';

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

export async function GET(req: Request) {
  // Public GET — published events only, meetingUrl is never in the list.
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city')?.trim();
    const type = searchParams.get('type')?.trim();
    const includeAll = searchParams.get('all') === 'true';

    const conds = [eq(events.isPublished, true)];
    if (!includeAll) conds.push(gte(events.startsAt, new Date()));
    if (city) conds.push(ilike(events.city, `%${city.replace(/[%_\\]/g, '\\$&')}%`));
    if (type) conds.push(eq(events.eventType, type));

    const rows = await db
      .select({
        id: events.id,
        organizerId: events.organizerId,
        title: events.title,
        description: events.description,
        coverImageUrl: events.coverImageUrl,
        eventType: events.eventType,
        city: events.city,
        venue: events.venue,
        isVirtual: events.isVirtual,
        startsAt: events.startsAt,
        endsAt: events.endsAt,
        maxAttendees: events.maxAttendees,
        isPublished: events.isPublished,
        createdAt: events.createdAt,
        updatedAt: events.updatedAt,
        organizerName: alumniProfiles.fullName,
        organizerPhoto: alumniProfiles.profileImageUrl,
        rsvpCount: sql<number>`(SELECT COUNT(*) FROM ${eventRsvps} WHERE ${eventRsvps.eventId} = ${events.id} AND ${eventRsvps.status} = 'going')`,
      })
      .from(events)
      .leftJoin(alumniProfiles, eq(events.organizerId, alumniProfiles.id))
      .where(and(...conds))
      .orderBy(asc(events.startsAt));

    // Hydrate the caller's own RSVP status per event when signed in.
    const myRsvps = new Map<string, string>();
    const { userId } = await auth();
    if (userId && rows.length > 0) {
      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, userId))
        .limit(1);
      if (me) {
        const mine = await db
          .select({ eventId: eventRsvps.eventId, status: eventRsvps.status })
          .from(eventRsvps)
          .where(
            and(
              eq(eventRsvps.alumniId, me.id),
              inArray(eventRsvps.eventId, rows.map((r) => r.id))
            )
          );
        for (const m of mine) myRsvps.set(m.eventId, m.status);
      }
    }

    return NextResponse.json(
      rows.map((r) => {
        const { organizerName, organizerPhoto, ...event } = r;
        return {
          ...event,
          description: event.description?.replace(/\s*\[seed:[a-z0-9-]+\]\s*$/i, '').trim() || null,
          organizer: { name: organizerName, photo: organizerPhoto },
          rsvpCount: Number(r.rsvpCount) || 0,
          myRsvp: myRsvps.get(r.id) ?? null,
        };
      })
    );
  } catch (err) {
    console.error('GET /api/events error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = CreateEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (new Date(parsed.data.startsAt).getTime() <= Date.now()) {
      return NextResponse.json({ error: 'Event start time must be in the future' }, { status: 400 });
    }
    if (
      parsed.data.endsAt &&
      new Date(parsed.data.endsAt).getTime() <= new Date(parsed.data.startsAt).getTime()
    ) {
      return NextResponse.json({ error: 'Event end time must be after the start time' }, { status: 400 });
    }

    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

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

    return NextResponse.json(event, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
