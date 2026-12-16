import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, jobs } from '@/db/schema';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FRESH_MS = 45 * 24 * 60 * 60 * 1000;

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  try {
    const [row] = await db
      .select({
        job: jobs,
        posterName: alumniProfiles.fullName,
        posterPhoto: alumniProfiles.profileImageUrl,
        posterCompany: alumniProfiles.currentCompany,
        posterPosition: alumniProfiles.currentPosition,
        posterBatch: alumniProfiles.batchYear,
        posterId: alumniProfiles.id,
      })
      .from(jobs)
      .leftJoin(alumniProfiles, eq(jobs.postedBy, alumniProfiles.id))
      .where(eq(jobs.id, id))
      .limit(1);

    if (!row) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    const now = Date.now();
    const stale =
      !row.job.isActive ||
      row.job.createdAt.getTime() <= now - FRESH_MS ||
      (row.job.expiresAt != null && row.job.expiresAt.getTime() <= now);

    let isOwner = false;
    if (stale) {
      const { userId } = await auth();
      if (userId) {
        const [me] = await db
          .select({ id: alumniProfiles.id })
          .from(alumniProfiles)
          .where(eq(alumniProfiles.clerkUserId, userId))
          .limit(1);
        isOwner = !!me && me.id === row.job.postedBy;
      }
      if (!isOwner) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (!isOwner) {
      void db
        .update(jobs)
        .set({ viewCount: sql`${jobs.viewCount} + 1` })
        .where(eq(jobs.id, id))
        .catch((err) => console.error('[jobs] view-count increment failed:', err));
    }

    const j = row.job;
    return NextResponse.json({
      id: j.id,
      postedBy: j.postedBy,
      title: j.title,
      company: j.company,
      companyLogoUrl: j.companyLogoUrl,
      location: j.location,
      isRemote: j.isRemote,
      jobType: j.jobType,
      experienceMin: j.experienceMin,
      experienceMax: j.experienceMax,
      salaryMin: j.salaryMin,
      salaryMax: j.salaryMax,
      salaryCurrency: j.salaryCurrency,
      description: j.description,
      requiredSkills: j.requiredSkills,
      applyUrl: j.applyUrl,
      acceptsReferrals: j.acceptsReferrals,
      isActive: j.isActive,
      expiresAt: j.expiresAt,
      viewCount: j.viewCount,
      createdAt: j.createdAt,
      updatedAt: j.updatedAt,
      poster: {
        id: row.posterId,
        name: row.posterName,
        photo: row.posterPhoto,
        company: row.posterCompany,
        position: row.posterPosition,
        batch: row.posterBatch,
      },
    });
  } catch (err) {
    console.error('GET /api/jobs/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = params.id;
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const [job] = await db
      .select({ postedBy: jobs.postedBy })
      .from(jobs)
      .where(eq(jobs.id, id))
      .limit(1);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    if (job.postedBy !== me.id) {
      return NextResponse.json(
        { error: 'Only the job poster can remove this listing' },
        { status: 403 }
      );
    }

    await db.update(jobs).set({ isActive: false }).where(eq(jobs.id, id));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/jobs/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
