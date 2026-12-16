import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, connections, notifications } from '@/db/schema';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PatchSchema = z.object({
  status: z.enum(['accepted', 'declined']),
});

// PATCH /api/connections/[id] — only the recipient may respond, only while
// pending. Notifies the requester (link: /connections).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Connection request not found' }, { status: 404 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = PatchSchema.safeParse(body);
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
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(connections)
      .where(eq(connections.id, params.id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: 'Connection request not found' }, { status: 404 });
    }
    if (existing.recipientId !== me.id) {
      return NextResponse.json(
        { error: 'Only the recipient can respond to this request' },
        { status: 403 }
      );
    }
    if (existing.status !== 'pending') {
      return NextResponse.json(
        { error: `This request was already ${existing.status}` },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(connections)
      .set({ status: parsed.data.status, respondedAt: new Date() })
      .where(eq(connections.id, params.id))
      .returning();

    await db.insert(notifications).values({
      recipientId: existing.requesterId,
      actorId: me.id,
      type: 'connection',
      title:
        parsed.data.status === 'accepted'
          ? `${me.name} accepted your connection request`
          : `${me.name} declined your connection request`,
      body: null,
      link: '/connections',
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error('PATCH /api/connections/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
