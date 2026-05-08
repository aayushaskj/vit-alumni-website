import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, or, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, referralRequests, notifications } from '@/db/schema';
import { referralRequestSentEmail, referralRequestReceivedEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const RequestSchema = z.object({
  referrerId: z.string().uuid(),
  jobId: z.string().uuid().optional().nullable(),
  company: z.string().min(1).max(120),
  positionTitle: z.string().max(160).optional().nullable(),
  message: z.string().min(20).max(2000),
  resumeUrl: z.string().url().optional().nullable(),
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
    const direction = searchParams.get('direction') || 'all';

    const cond =
      direction === 'sent'
        ? eq(referralRequests.requesterId, me.id)
        : direction === 'received'
        ? eq(referralRequests.referrerId, me.id)
        : or(eq(referralRequests.requesterId, me.id), eq(referralRequests.referrerId, me.id))!;

    const rows = await db
      .select()
      .from(referralRequests)
      .where(cond)
      .orderBy(desc(referralRequests.createdAt));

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
      .select({
        id: alumniProfiles.id,
        name: alumniProfiles.fullName,
        email: alumniProfiles.email,
        batchYear: alumniProfiles.batchYear,
        emailOnReferral: alumniProfiles.emailOnReferral,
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

    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (parsed.data.referrerId === me.id) {
      return NextResponse.json(
        { error: "You can't request a referral from yourself" },
        { status: 400 }
      );
    }

    const [referrer] = await db
      .select({
        id: alumniProfiles.id,
        name: alumniProfiles.fullName,
        email: alumniProfiles.email,
        emailOnReferral: alumniProfiles.emailOnReferral,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.id, parsed.data.referrerId))
      .limit(1);
    if (!referrer) {
      return NextResponse.json({ error: 'Referrer not found' }, { status: 404 });
    }

    const [request] = await db
      .insert(referralRequests)
      .values({
        requesterId: me.id,
        ...parsed.data,
      })
      .returning();

    // Notify the referrer in-app
    await db.insert(notifications).values({
      recipientId: parsed.data.referrerId,
      actorId: me.id,
      type: 'referral',
      title: `${me.name} requested a referral`,
      body: `For ${parsed.data.company}${parsed.data.positionTitle ? ` — ${parsed.data.positionTitle}` : ''}`,
      link: '/referrals',
    });

    // Transactional emails — gated by recipient prefs
    if (me.emailOnReferral) {
      void referralRequestSentEmail({
        to: me.email,
        requesterName: me.name,
        referrerName: referrer.name,
        company: parsed.data.company,
        positionTitle: parsed.data.positionTitle,
      });
    }
    if (referrer.emailOnReferral) {
      void referralRequestReceivedEmail({
        to: referrer.email,
        referrerName: referrer.name,
        requesterName: me.name,
        requesterBatch: me.batchYear,
        company: parsed.data.company,
        positionTitle: parsed.data.positionTitle,
        message: parsed.data.message,
      });
    }

    return NextResponse.json(request, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
