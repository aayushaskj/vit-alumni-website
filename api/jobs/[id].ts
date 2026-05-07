// =====================================================================
// GET    /api/jobs/[id]  — view a single job (increments view count)
// DELETE /api/jobs/[id]  — only the poster can deactivate the job
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq, and, sql } from 'drizzle-orm';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, jobs } from '../_lib/db';
import { ok, methodNotAllowed, unauthorized, notFound, forbidden, serverError } from '../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  const id = req.query.id as string;
  if (!id) return notFound(res);

  try {
    if (req.method === 'GET') {
      const [row] = await db
        .select({
          job: jobs,
          posterName: alumniProfiles.fullName,
          posterPhoto: alumniProfiles.profileImageUrl,
          posterCompany: alumniProfiles.currentCompany,
          posterPosition: alumniProfiles.currentPosition,
          posterId: alumniProfiles.id,
        })
        .from(jobs)
        .leftJoin(alumniProfiles, eq(jobs.postedBy, alumniProfiles.id))
        .where(eq(jobs.id, id))
        .limit(1);

      if (!row) return notFound(res, 'Job not found');

      // Increment view count (fire-and-forget)
      void db
        .update(jobs)
        .set({ viewCount: sql`${jobs.viewCount} + 1` })
        .where(eq(jobs.id, id));

      return ok(res, {
        ...row.job,
        poster: {
          id: row.posterId,
          name: row.posterName,
          photo: row.posterPhoto,
          company: row.posterCompany,
          position: row.posterPosition,
        },
      });
    }

    if (req.method === 'DELETE') {
      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
        .limit(1);
      if (!me) return forbidden(res);

      const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
      if (!job) return notFound(res, 'Job not found');
      if (job.postedBy !== me.id) return forbidden(res, "Only the job poster can remove this listing");

      await db.update(jobs).set({ isActive: false }).where(eq(jobs.id, id));
      return ok(res, { success: true });
    }

    return methodNotAllowed(res, ['GET', 'DELETE']);
  } catch (err) {
    return serverError(res, err);
  }
}
