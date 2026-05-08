// =====================================================================
// GET /api/home/stats — abstract counts for the home hero panel.
// No personal info, no individual names. Just totals.
// =====================================================================

import { NextResponse } from 'next/server';
import { and, eq, gte, count, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, events } from '@/db/schema';

export const dynamic = 'force-dynamic';
export const revalidate = 60;

export async function GET() {
  try {
    const [refer] = await db
      .select({ n: count() })
      .from(alumniProfiles)
      .where(
        and(
          eq(alumniProfiles.isProfilePublic, true),
          eq(alumniProfiles.isOpenToReferrals, true),
          isNotNull(alumniProfiles.currentCompany)
        )
      );

    const [mentor] = await db
      .select({ n: count() })
      .from(alumniProfiles)
      .where(
        and(
          eq(alumniProfiles.isProfilePublic, true),
          eq(alumniProfiles.isOpenToMentor, true)
        )
      );

    const [upcoming] = await db
      .select({ n: count() })
      .from(events)
      .where(and(eq(events.isPublished, true), gte(events.startsAt, new Date())));

    return NextResponse.json({
      openToRefer: Number(refer?.n) || 0,
      openToMentor: Number(mentor?.n) || 0,
      upcomingEvents: Number(upcoming?.n) || 0,
    });
  } catch (err) {
    console.error('GET /api/home/stats error:', err);
    return NextResponse.json({ openToRefer: 0, openToMentor: 0, upcomingEvents: 0 });
  }
}
