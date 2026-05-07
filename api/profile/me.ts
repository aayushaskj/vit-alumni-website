// =====================================================================
// GET  /api/profile/me  — fetch current user's alumni profile
// PATCH /api/profile/me — update current user's alumni profile
// =====================================================================
// On first GET after signup, auto-creates an alumni_profiles row from
// the Clerk user. This is how we sync Clerk auth -> our DB.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate, clerk } from '../_lib/auth';
import { db, alumniProfiles } from '../_lib/db';
import { ok, methodNotAllowed, unauthorized, serverError, badRequest } from '../_lib/respond';

const UpdateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phoneNumber: z.string().max(20).optional(),
  countryCode: z.string().max(6).optional(),
  campus: z.enum(['Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius']).optional(),
  batchYear: z.number().int().min(1984).max(2030).optional(),
  department: z.string().max(120).optional(),
  degree: z.string().max(60).optional(),
  registrationNumber: z.string().max(40).optional(),
  currentCompany: z.string().max(120).optional(),
  currentPosition: z.string().max(120).optional(),
  industry: z.string().max(60).optional(),
  yearsOfExperience: z.number().int().min(0).max(60).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  bio: z.string().max(2000).optional(),
  profileImageUrl: z.string().url().optional().nullable(),
  resumeUrl: z.string().url().optional().nullable(),
  linkedinUrl: z.string().url().optional().nullable(),
  githubUrl: z.string().url().optional().nullable(),
  twitterUrl: z.string().url().optional().nullable(),
  personalWebsite: z.string().url().optional().nullable(),
  isOpenToMentor: z.boolean().optional(),
  isOpenToReferrals: z.boolean().optional(),
  isSeekingMentor: z.boolean().optional(),
  isSeekingJobs: z.boolean().optional(),
  isProfilePublic: z.boolean().optional(),
});

function calcCompletion(p: Record<string, unknown>): number {
  const fields = [
    'fullName', 'phoneNumber', 'campus', 'batchYear', 'department',
    'currentCompany', 'currentPosition', 'city', 'bio', 'profileImageUrl', 'linkedinUrl'
  ];
  const filled = fields.filter((f) => {
    const v = p[f];
    return v !== null && v !== undefined && String(v).length > 0;
  }).length;
  return Math.round((filled / fields.length) * 100);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    if (req.method === 'GET') {
      // Try to find existing profile
      let [profile] = await db
        .select()
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
        .limit(1);

      // If not found, auto-create from Clerk user data
      if (!profile) {
        const clerkUser = await clerk.users.getUser(authed.clerkUserId);
        const fullName =
          [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
          authed.email.split('@')[0];

        const inserted = await db
          .insert(alumniProfiles)
          .values({
            clerkUserId: authed.clerkUserId,
            email: authed.email,
            fullName,
            campus: 'Vellore',
            profileImageUrl: clerkUser.imageUrl || null,
            profileCompletionPct: 0,
          })
          .returning();
        profile = inserted[0];
      }

      // Update last_active_at (fire-and-forget)
      void db
        .update(alumniProfiles)
        .set({ lastActiveAt: new Date() })
        .where(eq(alumniProfiles.id, profile.id));

      return ok(res, profile);
    }

    if (req.method === 'PATCH') {
      const parsed = UpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return badRequest(res, 'Invalid input', parsed.error.flatten());
      }

      // Get the current profile
      const [existing] = await db
        .select()
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
        .limit(1);

      if (!existing) {
        return badRequest(res, 'Profile not found — fetch it first via GET');
      }

      const merged = { ...existing, ...parsed.data };
      const completion = calcCompletion(merged);

      const [updated] = await db
        .update(alumniProfiles)
        .set({
          ...parsed.data,
          profileCompletionPct: completion,
          updatedAt: new Date(),
        })
        .where(eq(alumniProfiles.id, existing.id))
        .returning();

      return ok(res, updated);
    }

    return methodNotAllowed(res, ['GET', 'PATCH']);
  } catch (err) {
    return serverError(res, err);
  }
}
