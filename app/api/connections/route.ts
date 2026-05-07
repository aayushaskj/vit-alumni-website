import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq, or, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, connections, notifications } from '@/db/schema';

export const dynamic = 'force-dynamic';

const RequestSchema = z.object({
  recipientId: z.string().uuid(),
  message: z.string().max(500).optional(),
});

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('status') || 'all';
    const baseCond = or(eq(connections.requesterId, me.id), eq(connections.recipientId, me.id))!;
    const cond = filter === 'all' ? baseCond : and(baseCond, eq(connections.status, filter))!;

    const rows = await db
      .select()
      .from(connections)
      .where(cond)
      .orderBy(desc(connections.createdAt));

    return NextResponse.json(rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (parsed.data.recipientId === me.id) {
      return NextResponse.json(
        { error: "You can't connect with yourself" },
        { status: 400 }
      );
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

    if (existing.length) {
      return NextResponse.json(
        { error: 'Connection request already exists' },
        { status: 409 }
      );
    }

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

    return NextResponse.json(conn, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
