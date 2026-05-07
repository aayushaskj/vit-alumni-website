// =====================================================================
// GET  /api/jobs   — list active jobs
// POST /api/jobs   — post a new job (any signed-in alumni can post)
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, ilike, gt, desc, sql } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, jobs } from '../_lib/db';
import { ok, created, methodNotAllowed, unauthorized, badRequest, serverError } from '../_lib/respond';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    if (req.method === 'GET') {
      const search = (req.query.search as string | undefined)?.trim();
      const company = (req.query.company as string | undefined)?.trim();
      const jobType = (req.query.type as string | undefined)?.trim();
      const limit = Math.min(Number(req.query.limit) || 50, 200);
      const offset = Number(req.query.offset) || 0;

      const conds = [eq(jobs.isActive, true)];
      if (company) conds.push(ilike(jobs.company, `%${company}%`));
      if (jobType) conds.push(eq(jobs.jobType, jobType));
      if (search) {
        // simple search across title + description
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

      return ok(res, rows);
    }

    if (req.method === 'POST') {
      const parsed = PostJobSchema.safeParse(req.body);
      if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

      // Find caller's alumni profile id
      const [me] = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
        .limit(1);

      if (!me) return badRequest(res, 'Complete your profile before posting a job');

      const [job] = await db
        .insert(jobs)
        .values({
          postedBy: me.id,
          ...parsed.data,
        })
        .returning();

      return created(res, job);
    }

    return methodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    return serverError(res, err);
  }
}
