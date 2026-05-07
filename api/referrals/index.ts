// =====================================================================
// GET  /api/referrals  — list my referral requests (sent + received)
// POST /api/referrals  — request a referral from another alumnus
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, or, desc } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, referralRequests, notifications } from '../_lib/db';
import { ok, created, methodNotAllowed, unauthorized, badRequest, serverError } from '../_lib/respond';

const RequestSchema = z.object({
  referrerId: z.string().uuid(),
  jobId: z.string().uuid().optional().nullable(),
  company: z.string().min(1).max(120),
  positionTitle: z.string().max(160).optional().nullable(),
  message: z.string().min(20).max(2000),
  resumeUrl: z.string().url().optional().nullable(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Complete your profile first');

    if (req.method === 'GET') {
      const direction = (req.query.direction as string | undefined) || 'all';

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

      return ok(res, rows);
    }

    if (req.method === 'POST') {
      const parsed = RequestSchema.safeParse(req.body);
      if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

      if (parsed.data.referrerId === me.id) {
        return badRequest(res, "You can't request a referral from yourself");
      }

      const [request] = await db
        .insert(referralRequests)
        .values({
          requesterId: me.id,
          ...parsed.data,
        })
        .returning();

      // Notify the referrer
      await db.insert(notifications).values({
        recipientId: parsed.data.referrerId,
        actorId: me.id,
        type: 'referral',
        title: `${me.name} requested a referral`,
        body: `For ${parsed.data.company}${parsed.data.positionTitle ? ` — ${parsed.data.positionTitle}` : ''}`,
        link: '/referrals',
      });

      return created(res, request);
    }

    return methodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    return serverError(res, err);
  }
}
