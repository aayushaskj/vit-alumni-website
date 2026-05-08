import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, ne, ilike, or, sql, desc } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles } from '@/db/schema';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // Public GET — no auth required for browsing

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim();
    const batch = searchParams.get('batch') ? Number(searchParams.get('batch')) : undefined;
    const department = searchParams.get('department')?.trim();
    const city = searchParams.get('city')?.trim();
    const company = searchParams.get('company')?.trim();
    const campus = searchParams.get('campus')?.trim();
    const limit = Math.min(Number(searchParams.get('limit')) || 50, 200);
    const offset = Number(searchParams.get('offset')) || 0;

    const conds = [eq(alumniProfiles.isProfilePublic, true)];

    // If signed in, exclude the caller's own profile from the directory —
    // you never want to see yourself as a 'message me' card.
    const { userId } = await auth();
    if (userId) {
      conds.push(ne(alumniProfiles.clerkUserId, userId));
    }

    if (batch) conds.push(eq(alumniProfiles.batchYear, batch));
    if (department) conds.push(ilike(alumniProfiles.department, `%${department}%`));
    if (city) conds.push(ilike(alumniProfiles.city, `%${city}%`));
    if (company) conds.push(ilike(alumniProfiles.currentCompany, `%${company}%`));
    if (campus) conds.push(eq(alumniProfiles.campus, campus));

    if (search) {
      conds.push(
        or(
          ilike(alumniProfiles.fullName, `%${search}%`),
          ilike(alumniProfiles.currentCompany, `%${search}%`),
          ilike(alumniProfiles.currentPosition, `%${search}%`),
          ilike(alumniProfiles.department, `%${search}%`)
        )!
      );
    }

    const rows = await db
      .select({
        id: alumniProfiles.id,
        fullName: alumniProfiles.fullName,
        email: alumniProfiles.email,
        phoneNumber: alumniProfiles.phoneNumber,
        campus: alumniProfiles.campus,
        batchYear: alumniProfiles.batchYear,
        department: alumniProfiles.department,
        currentCompany: alumniProfiles.currentCompany,
        currentPosition: alumniProfiles.currentPosition,
        city: alumniProfiles.city,
        state: alumniProfiles.state,
        country: alumniProfiles.country,
        bio: alumniProfiles.bio,
        profileImageUrl: alumniProfiles.profileImageUrl,
        linkedinUrl: alumniProfiles.linkedinUrl,
        isVerified: alumniProfiles.isVerified,
        isOpenToMentor: alumniProfiles.isOpenToMentor,
        isOpenToReferrals: alumniProfiles.isOpenToReferrals,
        lastActiveAt: alumniProfiles.lastActiveAt,
      })
      .from(alumniProfiles)
      .where(and(...conds))
      .orderBy(desc(alumniProfiles.lastActiveAt), alumniProfiles.fullName)
      .limit(limit)
      .offset(offset);

    const enriched = rows.map((r) => ({ ...r, skills: [] as string[] }));

    return NextResponse.json(enriched);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
