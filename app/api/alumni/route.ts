import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, ne, ilike, or, desc, gte, count, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles } from '@/db/schema';

export const dynamic = 'force-dynamic';

// Public directory. Contract:
//   GET /api/alumni?search&batch&department&city&company&campus
//                   &mentor=1&referrer=1&limit=24&offset=0
//   -> { alumni: [...allowlisted public fields, skills: []], total, limit, offset,
//        facets: { campuses, batches, departments, companies, cities } }
// Only public profiles with >=30% completion are ever listed or counted in
// facets. Email / phone / clerk id / registration number are NEVER returned.

const MIN_COMPLETION = 30;

function like(value: string) {
  return `%${value.replace(/[%_\\]/g, '\\$&')}%`;
}

function truthy(v: string | null) {
  return v === '1' || v === 'true';
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim();
    const batchRaw = Number(searchParams.get('batch'));
    const batch = Number.isFinite(batchRaw) && batchRaw > 0 ? batchRaw : undefined;
    const department = searchParams.get('department')?.trim();
    const city = searchParams.get('city')?.trim();
    const company = searchParams.get('company')?.trim();
    const campus = searchParams.get('campus')?.trim();
    const availability = searchParams.get('availability')?.trim().toLowerCase();
    const mentorOnly = truthy(searchParams.get('mentor')) || availability === 'mentor';
    const referrerOnly =
      truthy(searchParams.get('referrer')) ||
      availability === 'referrer' ||
      availability === 'referrals';
    const limitRaw = Number(searchParams.get('limit'));
    const limit = Math.min(Math.max(Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 24, 1), 100);
    const offsetRaw = Number(searchParams.get('offset'));
    const offset = Number.isFinite(offsetRaw) && offsetRaw > 0 ? Math.floor(offsetRaw) : 0;

    const eligible = [
      eq(alumniProfiles.isProfilePublic, true),
      gte(alumniProfiles.profileCompletionPct, MIN_COMPLETION),
    ];
    const conds = [...eligible];

    // If signed in, exclude the caller's own profile from the directory.
    const { userId } = await auth();
    if (userId) conds.push(ne(alumniProfiles.clerkUserId, userId));

    if (batch) conds.push(eq(alumniProfiles.batchYear, batch));
    if (department) conds.push(ilike(alumniProfiles.department, like(department)));
    if (city) conds.push(ilike(alumniProfiles.city, like(city)));
    if (company) conds.push(ilike(alumniProfiles.currentCompany, like(company)));
    if (campus) conds.push(eq(alumniProfiles.campus, campus));
    if (mentorOnly) conds.push(eq(alumniProfiles.isOpenToMentor, true));
    if (referrerOnly) conds.push(eq(alumniProfiles.isOpenToReferrals, true));
    if (search) {
      conds.push(
        or(
          ilike(alumniProfiles.fullName, like(search)),
          ilike(alumniProfiles.currentCompany, like(search)),
          ilike(alumniProfiles.currentPosition, like(search)),
          ilike(alumniProfiles.department, like(search)),
          ilike(alumniProfiles.city, like(search))
        )!
      );
    }

    const [rows, totalRows, facetCampuses, facetBatches, facetDepartments, facetCompanies, facetCities] =
      await Promise.all([
        db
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
            city: alumniProfiles.city,
            state: alumniProfiles.state,
            country: alumniProfiles.country,
            bio: alumniProfiles.bio,
            profileImageUrl: alumniProfiles.profileImageUrl,
            linkedinUrl: alumniProfiles.linkedinUrl,
            isVerified: alumniProfiles.isVerified,
            isOpenToMentor: alumniProfiles.isOpenToMentor,
            isOpenToReferrals: alumniProfiles.isOpenToReferrals,
            isSeekingMentor: alumniProfiles.isSeekingMentor,
            isSeekingJobs: alumniProfiles.isSeekingJobs,
            lastActiveAt: alumniProfiles.lastActiveAt,
          })
          .from(alumniProfiles)
          .where(and(...conds))
          .orderBy(desc(alumniProfiles.lastActiveAt), alumniProfiles.fullName)
          .limit(limit)
          .offset(offset),
        db.select({ n: count() }).from(alumniProfiles).where(and(...conds)),
        db.selectDistinct({ v: alumniProfiles.campus }).from(alumniProfiles).where(and(...eligible)),
        db
          .selectDistinct({ v: alumniProfiles.batchYear })
          .from(alumniProfiles)
          .where(and(...eligible, isNotNull(alumniProfiles.batchYear))),
        db
          .selectDistinct({ v: alumniProfiles.department })
          .from(alumniProfiles)
          .where(and(...eligible, isNotNull(alumniProfiles.department))),
        db
          .selectDistinct({ v: alumniProfiles.currentCompany })
          .from(alumniProfiles)
          .where(and(...eligible, isNotNull(alumniProfiles.currentCompany))),
        db
          .selectDistinct({ v: alumniProfiles.city })
          .from(alumniProfiles)
          .where(and(...eligible, isNotNull(alumniProfiles.city))),
      ]);

    const strings = (rowsIn: { v: string | null }[]) =>
      [...new Set(rowsIn.map((r) => r.v?.trim()).filter((v): v is string => !!v))].sort((a, b) =>
        a.localeCompare(b)
      );

    return NextResponse.json({
      alumni: rows.map((r) => ({ ...r, skills: [] as string[] })),
      total: Number(totalRows[0]?.n) || 0,
      limit,
      offset,
      facets: {
        campuses: strings(facetCampuses),
        batches: [...new Set(facetBatches.map((r) => r.v).filter((v): v is number => v != null))].sort(
          (a, b) => b - a
        ),
        departments: strings(facetDepartments),
        companies: strings(facetCompanies),
        cities: strings(facetCities),
      },
    });
  } catch (err) {
    console.error('GET /api/alumni error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
