import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, jobs, events } from '@/db/schema';

// Don't prerender at build time — this route depends on the live DB.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM ${alumniProfiles} WHERE is_profile_public = true AND profile_completion_pct >= 30) AS total_alumni,
        (SELECT COUNT(DISTINCT current_company) FROM ${alumniProfiles} WHERE current_company IS NOT NULL AND is_profile_public = true AND profile_completion_pct >= 30) AS total_companies,
        (SELECT COUNT(DISTINCT country) FROM ${alumniProfiles} WHERE country IS NOT NULL AND is_profile_public = true AND profile_completion_pct >= 30) AS total_countries,
        (SELECT COUNT(DISTINCT city) FROM ${alumniProfiles} WHERE city IS NOT NULL AND is_profile_public = true AND profile_completion_pct >= 30) AS total_cities,
        (SELECT COUNT(*) FROM ${jobs} WHERE is_active = true AND created_at > NOW() - INTERVAL '45 days' AND (expires_at IS NULL OR expires_at > NOW())) AS active_jobs,
        (SELECT COUNT(*) FROM ${events} WHERE is_published = true AND starts_at >= NOW()) AS upcoming_events
    `);
    // neon-http returns { rows: [...] }, drizzle's .execute may return an array-like.
    // Handle both shapes safely.
    const stats =
      (result as { rows?: Record<string, unknown>[] }).rows?.[0] ??
      (Array.isArray(result) ? result[0] : result);

    const response = NextResponse.json(stats);
    response.headers.set('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return response;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
