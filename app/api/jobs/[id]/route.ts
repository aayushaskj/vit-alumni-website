import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, jobs } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = params.id;
  if (!id) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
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

    if (!row) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    // Increment view count (fire-and-forget)
    void db
      .update(jobs)
      .set({ viewCount: sql`${jobs.viewCount} + 1` })
      .where(eq(jobs.id, id));

    return NextResponse.json({
      ...row.job,
      poster: {
        id: row.posterId,
        name: row.posterName,
        photo: row.posterPhoto,
        company: row.posterCompany,
        position: row.posterPosition,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = params.id;
  if (!id) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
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
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
