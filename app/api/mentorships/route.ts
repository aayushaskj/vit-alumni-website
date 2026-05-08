// =====================================================================
// POST /api/mentorships — request mentorship from another alumnus
// GET  /api/mentorships — list my mentorship requests (sent + received)
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq, or, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, mentorships, notifications } from '@/db/schema';

export const dynamic = 'force-dynamic';

const RequestSchema = z.object({
  mentorId: z.string().uuid(),
  goals: z.string().min(5).max(2000),
  requestMessage: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json().catch(() => null);
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [me] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) {
      return NextResponse.json(
        { error: 'Complete your profile first' },
        { status: 400 }
      );
    }

    if (parsed.data.mentorId === me.id) {
      return NextResponse.json(
        { error: "You can't request mentorship from yourself" },
        { status: 400 }
      );
    }

    const [request] = await db
      .insert(mentorships)
      .values({
        mentorId: parsed.data.mentorId,
        menteeId: me.id,
        goals: parsed.data.goals,
        requestMessage: parsed.data.requestMessage,
      })
      .returning();

    // Notify mentor
    await db.insert(notifications).values({
      recipientId: parsed.data.mentorId,
      actorId: me.id,
      type: 'mentorship',
      title: `${me.name} requested mentorship`,
      body: parsed.data.goals.slice(0, 140),
      link: '/mentorship',
    });

    return NextResponse.json(request, { status: 201 });
  } catch (err) {
    console.error('POST /api/mentorships error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) return NextResponse.json([]);

    const { searchParams } = new URL(req.url);
    const direction = searchParams.get('direction') || 'all';

    const cond =
      direction === 'sent'
        ? eq(mentorships.menteeId, me.id)
        : direction === 'received'
        ? eq(mentorships.mentorId, me.id)
        : or(eq(mentorships.menteeId, me.id), eq(mentorships.mentorId, me.id))!;

    const rows = await db
      .select()
      .from(mentorships)
      .where(cond)
      .orderBy(desc(mentorships.createdAt));

    return NextResponse.json(rows);
  } catch (err) {
    console.error('GET /api/mentorships error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
