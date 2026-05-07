// =====================================================================
// GET /api/alumni/[id] — fetch a single alumni's public profile
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq } from 'drizzle-orm';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, workExperience, education } from '../_lib/db';
import { ok, methodNotAllowed, unauthorized, notFound, serverError } from '../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  const id = req.query.id as string;
  if (!id) return notFound(res);

  try {
    const [profile] = await db
      .select()
      .from(alumniProfiles)
      .where(and(eq(alumniProfiles.id, id), eq(alumniProfiles.isProfilePublic, true)))
      .limit(1);

    if (!profile) return notFound(res, 'Alumni not found');

    const [work, edu] = await Promise.all([
      db.select().from(workExperience).where(eq(workExperience.alumniId, id)),
      db.select().from(education).where(eq(education.alumniId, id)),
    ]);

    return ok(res, {
      ...profile,
      workExperience: work,
      education: edu,
    });
  } catch (err) {
    return serverError(res, err);
  }
}
