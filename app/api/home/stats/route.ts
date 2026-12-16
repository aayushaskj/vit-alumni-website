// GET /api/home/stats — abstract counts for the home hero panel.
// No personal info. Counts only public profiles >=30% complete and
// upcoming published events. DB errors return 500 (never fake zeros) so
// "broken" and "empty" look different.

import { NextResponse } from 'next/server';
import { and, eq, gte, count, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, events } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const eligible = [
      eq(alumniProfiles.isProfilePublic, true),
      gte(alumniProfiles.profileCompletionPct, 30),
    ];
    const [[refer], [mentor], [upcoming]] = await Promise.all([
      db
        .select({ n: count() })
        .from(alumniProfiles)
        .where(
          and(...eligible, eq(alumniProfiles.isOpenToReferrals, true), isNotNull(alumniProfiles.currentCompany))
        ),
      db
        .select({ n: count() })
        .from(alumniProfiles)
        .where(and(...eligible, eq(alumniProfiles.isOpenToMentor, true))),
      db
        .select({ n: count() })
        .from(events)
        .where(and(eq(events.isPublished, true), gte(events.startsAt, new Date()))),
    ]);

    return NextResponse.json({
      openToRefer: Number(refer?.n) || 0,
      openToMentor: Number(mentor?.n) || 0,
      upcomingEvents: Number(upcoming?.n) || 0,
    });
  } catch (err) {
    console.error('GET /api/home/stats error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
