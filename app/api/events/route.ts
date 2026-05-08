import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, gte, asc, ilike, sql } from 'drizzle-orm';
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
  // Public GET — no auth required for browsing

  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city')?.trim();
    const type = searchParams.get('type')?.trim();
    const includeAll = searchParams.get('all') === 'true';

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

    return NextResponse.json(
      rows.map((r) => ({
        ...r.event,
        description: r.event.description?.replace(/\s*\[seed:[a-z0-9-]+\]\s*$/i, '').trim() || null,
        organizer: { name: r.organizerName, photo: r.organizerPhoto },
        rsvpCount: Number(r.rsvpCount) || 0,
      }))
    );
  } catch (err) {
    console.error(err);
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
