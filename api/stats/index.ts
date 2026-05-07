// =====================================================================
// GET /api/stats — public stats for the home page
// =====================================================================
// Returns real, dynamic counts from the DB.
// Cached at the edge for 5 minutes (no need to hit DB on every page load).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from 'drizzle-orm';
import { db, alumniProfiles, jobs, events } from '../_lib/db';
import { ok, methodNotAllowed, serverError } from '../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  try {
    const [stats] = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM ${alumniProfiles} WHERE is_profile_public = true) AS total_alumni,
        (SELECT COUNT(DISTINCT current_company) FROM ${alumniProfiles} WHERE current_company IS NOT NULL) AS total_companies,
        (SELECT COUNT(DISTINCT country) FROM ${alumniProfiles} WHERE country IS NOT NULL) AS total_countries,
        (SELECT COUNT(DISTINCT city) FROM ${alumniProfiles} WHERE city IS NOT NULL) AS total_cities,
        (SELECT COUNT(*) FROM ${jobs} WHERE is_active = true) AS active_jobs,
        (SELECT COUNT(*) FROM ${events} WHERE is_published = true AND starts_at >= NOW()) AS upcoming_events
    `);

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return ok(res, stats);
  } catch (err) {
    return serverError(res, err);
  }
}
