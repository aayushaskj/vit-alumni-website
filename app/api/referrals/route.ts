import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, desc, sql, gt, or, isNull } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, referralRequests, notifications, jobs } from '@/db/schema';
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

const referralFields = {
  id: referralRequests.id,
  jobId: referralRequests.jobId,
  requesterId: referralRequests.requesterId,
  referrerId: referralRequests.referrerId,
  company: referralRequests.company,
  positionTitle: referralRequests.positionTitle,
  message: referralRequests.message,
  resumeUrl: referralRequests.resumeUrl,
  status: referralRequests.status,
  responseMessage: referralRequests.responseMessage,
  createdAt: referralRequests.createdAt,
  respondedAt: referralRequests.respondedAt,
};

// GET /api/referrals -> { sent: [...], received: [...] }
// sent rows carry referrerName/referrerCompany; received rows carry
// requesterName/requesterBatch/requesterCompany/requesterLinkedin.
export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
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

    const referrer = alias(alumniProfiles, 'referrer');
    const requester = alias(alumniProfiles, 'requester');

    const [sent, received] = await Promise.all([
      db
        .select({
          ...referralFields,
          referrerName: referrer.fullName,
          referrerCompany: referrer.currentCompany,
          referrerPosition: referrer.currentPosition,
          referrerPhoto: referrer.profileImageUrl,
          referrerBatch: referrer.batchYear,
        })
        .from(referralRequests)
        .leftJoin(referrer, eq(referralRequests.referrerId, referrer.id))
        .where(eq(referralRequests.requesterId, me.id))
        .orderBy(desc(referralRequests.createdAt)),
      db
        .select({
          ...referralFields,
          requesterName: requester.fullName,
          requesterBatch: requester.batchYear,
          requesterCompany: requester.currentCompany,
          requesterPosition: requester.currentPosition,
          requesterLinkedin: requester.linkedinUrl,
          requesterPhoto: requester.profileImageUrl,
          requesterCampus: requester.campus,
        })
        .from(referralRequests)
        .leftJoin(requester, eq(referralRequests.requesterId, requester.id))
        .where(eq(referralRequests.referrerId, me.id))
        .orderBy(desc(referralRequests.createdAt)),
    ]);

    return NextResponse.json({ sent, received });
  } catch (err) {
    console.error('GET /api/referrals error:', err);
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

    const body = await req.json().catch(() => null);
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = { ...parsed.data, company: parsed.data.company.trim() };

    if (data.referrerId === me.id) {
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
        isProfilePublic: alumniProfiles.isProfilePublic,
        profileCompletionPct: alumniProfiles.profileCompletionPct,
        isOpenToReferrals: alumniProfiles.isOpenToReferrals,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.id, data.referrerId))
      .limit(1);
    if (!referrer) {
      return NextResponse.json({ error: 'Referrer not found' }, { status: 404 });
    }
    if (!referrer.isProfilePublic || referrer.profileCompletionPct < 30) {
      return NextResponse.json(
        { error: 'This member is not available for referral requests' },
        { status: 403 }
      );
    }

    // Eligible if open to referrals, or if they posted the (live) job named.
    let eligible = referrer.isOpenToReferrals;
    if (data.jobId) {
      const cutoff = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000);
      const [job] = await db
        .select({ id: jobs.id, postedBy: jobs.postedBy })
        .from(jobs)
        .where(
          and(
            eq(jobs.id, data.jobId),
            eq(jobs.isActive, true),
            gt(jobs.createdAt, cutoff),
            or(isNull(jobs.expiresAt), gt(jobs.expiresAt, new Date()))!
          )
        )
        .limit(1);
      if (!job) {
        return NextResponse.json({ error: 'Job not found or no longer active' }, { status: 404 });
      }
      if (job.postedBy !== referrer.id) {
        return NextResponse.json(
          { error: 'Referral requests for a job must go to the member who posted it' },
          { status: 400 }
        );
      }
      eligible = true;
    }
    if (!eligible) {
      return NextResponse.json(
        { error: 'This member is not open to referral requests' },
        { status: 403 }
      );
    }

    // Duplicate guard: one pending request per requester+referrer+company.
    const [duplicate] = await db
      .select({ id: referralRequests.id })
      .from(referralRequests)
      .where(
        and(
          eq(referralRequests.requesterId, me.id),
          eq(referralRequests.referrerId, referrer.id),
          eq(referralRequests.status, 'pending'),
          sql`lower(trim(${referralRequests.company})) = ${data.company.toLowerCase()}`
        )
      )
      .limit(1);
    if (duplicate) {
      return NextResponse.json(
        { error: 'You already have a pending referral request with this member for this company' },
        { status: 409 }
      );
    }

    const [request] = await db
      .insert(referralRequests)
      .values({ requesterId: me.id, ...data })
      .returning();

    await db.insert(notifications).values({
      recipientId: referrer.id,
      actorId: me.id,
      type: 'referral',
      title: `${me.name} requested a referral`,
      body: `For ${data.company}${data.positionTitle ? ` — ${data.positionTitle}` : ''}`,
      link: '/referrals',
    });

    if (me.emailOnReferral) {
      void referralRequestSentEmail({
        to: me.email,
        requesterName: me.name,
        referrerName: referrer.name,
        company: data.company,
        positionTitle: data.positionTitle,
      });
    }
    if (referrer.emailOnReferral) {
      void referralRequestReceivedEmail({
        to: referrer.email,
        referrerName: referrer.name,
        requesterName: me.name,
        requesterBatch: me.batchYear,
        company: data.company,
        positionTitle: data.positionTitle,
        message: data.message,
      });
    }

    return NextResponse.json(request, { status: 201 });
  } catch (err) {
    console.error('POST /api/referrals error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
