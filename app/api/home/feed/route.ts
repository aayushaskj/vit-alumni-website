// =====================================================================
// GET /api/home/feed — 3 most-interesting recent items for the home hero
// =====================================================================
// Mixes: newest mentor, newest referrer, soonest event, freshest job.
// Returns up to 3 items with a tone tag the home page renders as a chip.
// Public — anyone (signed in or not) can hit this.
// =====================================================================

import { NextResponse } from 'next/server';
import { and, desc, eq, gte, asc, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, events, jobs } from '@/db/schema';

export const dynamic = 'force-dynamic';
export const revalidate = 60; // CDN cache for 60s

interface FeedItem {
  kind: 'alumni' | 'event' | 'job';
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: 'green' | 'purple' | 'blue' | 'amber';
  initials: string;
}

function makeInitials(s: string): string {
  return s
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export async function GET() {
  try {
    // 1. Most recent alumnus open to refer
    const referrers = await db
      .select({
        fullName: alumniProfiles.fullName,
        batchYear: alumniProfiles.batchYear,
        campus: alumniProfiles.campus,
        currentCompany: alumniProfiles.currentCompany,
      })
      .from(alumniProfiles)
      .where(
        and(
          eq(alumniProfiles.isProfilePublic, true),
          eq(alumniProfiles.isOpenToReferrals, true),
          isNotNull(alumniProfiles.currentCompany)
        )
      )
      .orderBy(desc(alumniProfiles.lastActiveAt), desc(alumniProfiles.updatedAt))
      .limit(1);

    // 2. Most recent alumnus open to mentor
    const mentors = await db
      .select({
        fullName: alumniProfiles.fullName,
        batchYear: alumniProfiles.batchYear,
        campus: alumniProfiles.campus,
        currentCompany: alumniProfiles.currentCompany,
      })
      .from(alumniProfiles)
      .where(
        and(
          eq(alumniProfiles.isProfilePublic, true),
          eq(alumniProfiles.isOpenToMentor, true),
          isNotNull(alumniProfiles.currentCompany)
        )
      )
      .orderBy(desc(alumniProfiles.lastActiveAt), desc(alumniProfiles.updatedAt))
      .limit(1);

    // 3. Soonest upcoming event
    const upcomingEvents = await db
      .select({
        id: events.id,
        title: events.title,
        city: events.city,
        startsAt: events.startsAt,
        eventType: events.eventType,
      })
      .from(events)
      .where(and(eq(events.isPublished, true), gte(events.startsAt, new Date())))
      .orderBy(asc(events.startsAt))
      .limit(1);

    // 4. Most recent active job
    const recentJobs = await db
      .select({
        title: jobs.title,
        company: jobs.company,
        location: jobs.location,
        isRemote: jobs.isRemote,
      })
      .from(jobs)
      .where(eq(jobs.isActive, true))
      .orderBy(desc(jobs.createdAt))
      .limit(1);

    const items: FeedItem[] = [];

    if (referrers[0]) {
      const r = referrers[0];
      items.push({
        kind: 'alumni',
        title: r.fullName,
        subtitle: `VIT ${r.campus} ${r.batchYear ? `’${String(r.batchYear).slice(-2)}` : ''} · ${r.currentCompany}`.trim(),
        badge: 'Open to refer',
        badgeTone: 'purple',
        initials: makeInitials(r.fullName),
      });
    }

    if (mentors[0]) {
      const m = mentors[0];
      items.push({
        kind: 'alumni',
        title: m.fullName,
        subtitle: `VIT ${m.campus} ${m.batchYear ? `’${String(m.batchYear).slice(-2)}` : ''} · ${m.currentCompany}`.trim(),
        badge: 'Open to mentor',
        badgeTone: 'green',
        initials: makeInitials(m.fullName),
      });
    }

    if (upcomingEvents[0]) {
      const e = upcomingEvents[0];
      const date = new Date(e.startsAt);
      const dateLabel = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      items.push({
        kind: 'event',
        title: e.title.length > 32 ? e.title.slice(0, 30) + '…' : e.title,
        subtitle: `${e.city || 'Virtual'} · ${dateLabel}`,
        badge: e.eventType.charAt(0).toUpperCase() + e.eventType.slice(1),
        badgeTone: 'amber',
        initials: '📅',
      });
    } else if (recentJobs[0]) {
      // Only fall back to jobs if no upcoming event — keeps variety
      const j = recentJobs[0];
      items.push({
        kind: 'job',
        title: j.title.length > 32 ? j.title.slice(0, 30) + '…' : j.title,
        subtitle: `${j.company}${j.location ? ` · ${j.location}` : j.isRemote ? ' · Remote' : ''}`,
        badge: 'New job',
        badgeTone: 'blue',
        initials: makeInitials(j.company),
      });
    }

    return NextResponse.json({ items: items.slice(0, 3) });
  } catch (err) {
    console.error('GET /api/home/feed error:', err);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
