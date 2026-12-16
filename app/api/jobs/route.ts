import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, ilike, gt, desc, sql, or, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, jobs } from '@/db/schema';

export const dynamic = 'force-dynamic';

const PostJobSchema = z.object({
  title: z.string().min(2).max(160),
  company: z.string().min(1).max(120),
  companyLogoUrl: z.string().url().optional().nullable(),
  location: z.string().max(120).optional().nullable(),
  isRemote: z.boolean().optional(),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'internship']),
  experienceMin: z.number().int().min(0).max(50).optional(),
  experienceMax: z.number().int().min(0).max(50).optional(),
  salaryMin: z.number().int().min(0).optional(),
  salaryMax: z.number().int().min(0).optional(),
  salaryCurrency: z.string().max(6).optional(),
  description: z.string().min(20).max(10000),
  requiredSkills: z.array(z.string().max(60)).max(30).optional(),
  applyUrl: z.string().url().optional().nullable(),
  acceptsReferrals: z.boolean().optional(),
});

export async function GET(req: Request) {
  // Public GET — no auth required for browsing

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim();
    const company = searchParams.get('company')?.trim();
    const jobType = searchParams.get('type')?.trim();
    const limit = Math.min(Number(searchParams.get('limit')) || 50, 200);
    const offset = Number(searchParams.get('offset')) || 0;

    // Freshness: hide listings older than 45 days or past their expiry.
    const cutoff = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000);
    const conds = [
      eq(jobs.isActive, true),
      gt(jobs.createdAt, cutoff),
      or(isNull(jobs.expiresAt), gt(jobs.expiresAt, new Date()))!,
    ];
    if (company) conds.push(ilike(jobs.company, `%${company}%`));
    if (jobType) conds.push(eq(jobs.jobType, jobType));
    if (search) {
      conds.push(sql`(${jobs.title} ILIKE ${'%' + search + '%'} OR ${jobs.description} ILIKE ${'%' + search + '%'})`);
    }

    const rows = await db
      .select({
        id: jobs.id,
        title: jobs.title,
        company: jobs.company,
        companyLogoUrl: jobs.companyLogoUrl,
        location: jobs.location,
        isRemote: jobs.isRemote,
        jobType: jobs.jobType,
        experienceMin: jobs.experienceMin,
        experienceMax: jobs.experienceMax,
        salaryMin: jobs.salaryMin,
        salaryMax: jobs.salaryMax,
        salaryCurrency: jobs.salaryCurrency,
        description: jobs.description,
        requiredSkills: jobs.requiredSkills,
        applyUrl: jobs.applyUrl,
        acceptsReferrals: jobs.acceptsReferrals,
        expiresAt: jobs.expiresAt,
        createdAt: jobs.createdAt,
        postedBy: jobs.postedBy,
        posterName: alumniProfiles.fullName,
        posterPhoto: alumniProfiles.profileImageUrl,
        posterCompany: alumniProfiles.currentCompany,
        posterPosition: alumniProfiles.currentPosition,
      })
      .from(jobs)
      .leftJoin(alumniProfiles, eq(jobs.postedBy, alumniProfiles.id))
      .where(and(...conds))
      .orderBy(desc(jobs.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = PostJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const [job] = await db
      .insert(jobs)
      .values({
        postedBy: me.id,
        ...parsed.data,
        expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      })
      .returning();

    return NextResponse.json(job, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
