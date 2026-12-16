import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, referralRequests, notifications } from '@/db/schema';
import { referralResponseEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PatchSchema = z.object({
  status: z.enum(['accepted', 'declined']),
  responseMessage: z.string().max(2000).optional().nullable(),
});

// PATCH /api/referrals/[id] — only the referrer may respond, only while the
// request is pending. Notifies + emails the requester (link: /referrals).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Referral request not found' }, { status: 404 });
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
      .from(referralRequests)
      .where(eq(referralRequests.id, params.id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: 'Referral request not found' }, { status: 404 });
    }
    if (existing.referrerId !== me.id) {
      return NextResponse.json(
        { error: 'Only the referrer can respond to this request' },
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
      .update(referralRequests)
      .set({
        status: parsed.data.status,
        responseMessage: parsed.data.responseMessage ?? null,
        respondedAt: new Date(),
      })
      .where(eq(referralRequests.id, params.id))
      .returning();

    const [requester] = await db
      .select({
        name: alumniProfiles.fullName,
        email: alumniProfiles.email,
        emailOnReferral: alumniProfiles.emailOnReferral,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.id, existing.requesterId))
      .limit(1);

    const accepted = parsed.data.status === 'accepted';
    await db.insert(notifications).values({
      recipientId: existing.requesterId,
      actorId: me.id,
      type: 'referral',
      title: accepted
        ? `${me.name} accepted your referral request`
        : `${me.name} declined your referral request`,
      body: `For ${existing.company}${existing.positionTitle ? ` — ${existing.positionTitle}` : ''}`,
      link: '/referrals',
    });

    if (requester?.emailOnReferral) {
      void referralResponseEmail({
        to: requester.email,
        requesterName: requester.name,
        referrerName: me.name,
        company: existing.company,
        positionTitle: existing.positionTitle,
        status: parsed.data.status,
        responseMessage: parsed.data.responseMessage,
      });
    }

    return NextResponse.json({ ...updated, requesterName: requester?.name ?? null });
  } catch (err) {
    console.error('PATCH /api/referrals/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
