import { NextResponse } from 'next/server';
import { and, eq, gte } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, workExperience, education } from '@/db/schema';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Public single profile: allowlisted fields only. 404 unless the profile is
// public and at least 30% complete. Never returns email, phone, clerk id,
// registration number, resume, or notification preferences.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json({ error: 'Alumni not found' }, { status: 404 });
  }

  try {
    const [profile] = await db
      .select({
        id: alumniProfiles.id,
        fullName: alumniProfiles.fullName,
        campus: alumniProfiles.campus,
        batchYear: alumniProfiles.batchYear,
        department: alumniProfiles.department,
        degree: alumniProfiles.degree,
        currentCompany: alumniProfiles.currentCompany,
        currentPosition: alumniProfiles.currentPosition,
        industry: alumniProfiles.industry,
        yearsOfExperience: alumniProfiles.yearsOfExperience,
        city: alumniProfiles.city,
        state: alumniProfiles.state,
        country: alumniProfiles.country,
        bio: alumniProfiles.bio,
        profileImageUrl: alumniProfiles.profileImageUrl,
        coverImageUrl: alumniProfiles.coverImageUrl,
        linkedinUrl: alumniProfiles.linkedinUrl,
        githubUrl: alumniProfiles.githubUrl,
        twitterUrl: alumniProfiles.twitterUrl,
        personalWebsite: alumniProfiles.personalWebsite,
        isVerified: alumniProfiles.isVerified,
        isOpenToMentor: alumniProfiles.isOpenToMentor,
        isOpenToReferrals: alumniProfiles.isOpenToReferrals,
        isSeekingMentor: alumniProfiles.isSeekingMentor,
        isSeekingJobs: alumniProfiles.isSeekingJobs,
        lastActiveAt: alumniProfiles.lastActiveAt,
      })
      .from(alumniProfiles)
      .where(
        and(
          eq(alumniProfiles.id, id),
          eq(alumniProfiles.isProfilePublic, true),
          gte(alumniProfiles.profileCompletionPct, 30)
        )
      )
      .limit(1);

    if (!profile) return NextResponse.json({ error: 'Alumni not found' }, { status: 404 });

    const [work, edu] = await Promise.all([
      db
        .select({
          id: workExperience.id,
          company: workExperience.company,
          position: workExperience.position,
          location: workExperience.location,
          startDate: workExperience.startDate,
          endDate: workExperience.endDate,
          isCurrent: workExperience.isCurrent,
        })
        .from(workExperience)
        .where(eq(workExperience.alumniId, id)),
      db
        .select({
          id: education.id,
          institution: education.institution,
          degree: education.degree,
          fieldOfStudy: education.fieldOfStudy,
          startYear: education.startYear,
          endYear: education.endYear,
        })
        .from(education)
        .where(eq(education.alumniId, id)),
    ]);

    return NextResponse.json({ ...profile, skills: [] as string[], workExperience: work, education: edu });
  } catch (err) {
    console.error('GET /api/alumni/[id] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
