import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, workExperience, education } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = params.id;
  if (!id) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
    const [profile] = await db
      .select()
      .from(alumniProfiles)
      .where(and(eq(alumniProfiles.id, id), eq(alumniProfiles.isProfilePublic, true)))
      .limit(1);

    if (!profile) return NextResponse.json({ error: 'Alumni not found' }, { status: 404 });

    const [work, edu] = await Promise.all([
      db.select().from(workExperience).where(eq(workExperience.alumniId, id)),
      db.select().from(education).where(eq(education.alumniId, id)),
    ]);

    return NextResponse.json({
      ...profile,
      workExperience: work,
      education: edu,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
