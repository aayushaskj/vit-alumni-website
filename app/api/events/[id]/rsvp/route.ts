import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, events, eventRsvps } from '@/db/schema';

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

    const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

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

    return NextResponse.json(rsvp);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
