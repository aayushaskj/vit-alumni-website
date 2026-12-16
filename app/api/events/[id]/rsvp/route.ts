import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, count, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, events, eventRsvps } from '@/db/schema';
import { eventRsvpEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const RsvpSchema = z.object({
  status: z.enum(['going', 'maybe', 'not_going']),
  notes: z.string().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const eventId = params.id;
  if (!eventId) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = RsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [me] = await db
      .select({
        id: alumniProfiles.id,
        email: alumniProfiles.email,
        fullName: alumniProfiles.fullName,
        emailOnRsvp: alumniProfiles.emailOnRsvp,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    if (!event || !event.isPublished) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    if (event.startsAt.getTime() <= Date.now() && parsed.data.status !== 'not_going') {
      return NextResponse.json({ error: 'This event has already started' }, { status: 400 });
    }

    // Was this a status change? Look up existing RSVP first so we only
    // email when the user actually transitions (e.g. unset -> going).
    const [prior] = await db
      .select({ status: eventRsvps.status })
      .from(eventRsvps)
      .where(and(eq(eventRsvps.eventId, eventId), eq(eventRsvps.alumniId, me.id)))
      .limit(1);
    const isStatusChange = !prior || prior.status !== parsed.data.status;

    // Capacity: 'going' seats are capped at maxAttendees (excluding the
    // caller's own existing 'going' seat). Note: check-then-insert is not
    // transactional, so a simultaneous rush can overshoot by a seat or two.
    if (parsed.data.status === 'going' && event.maxAttendees != null && prior?.status !== 'going') {
      const [going] = await db
        .select({ n: count() })
        .from(eventRsvps)
        .where(
          and(
            eq(eventRsvps.eventId, eventId),
            eq(eventRsvps.status, 'going'),
            ne(eventRsvps.alumniId, me.id)
          )
        );
      if ((Number(going?.n) || 0) >= event.maxAttendees) {
        return NextResponse.json({ error: 'This event is full' }, { status: 409 });
      }
    }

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

    // Confirmation email — only on status change AND if user opted in
    if (isStatusChange && me.emailOnRsvp) {
      const venue = event.isVirtual
        ? 'Online (link will be shared closer to the event)'
        : [event.venue, event.city].filter(Boolean).join(', ') || null;
      void eventRsvpEmail({
        to: me.email,
        attendeeName: me.fullName,
        eventTitle: event.title,
        eventStartsAt: event.startsAt,
        eventLocation: venue,
        eventId: event.id,
        status: parsed.data.status,
      });
    }

    return NextResponse.json(rsvp);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
