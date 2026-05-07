// =====================================================================
// GET /api/alumni — list public, verified alumni profiles
// =====================================================================
// Query params:
//   ?search=<text>      — searches name, company, position, department
//   ?batch=<year>       — filter by graduation year
//   ?department=<text>
//   ?city=<text>
//   ?company=<text>
//   ?campus=<text>
//   ?limit=<n>          — default 50, max 200
//   ?offset=<n>         — default 0

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, ilike, or, sql, desc } from 'drizzle-orm';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles } from '../_lib/db';
import { ok, methodNotAllowed, unauthorized, serverError } from '../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  // Require sign-in to view directory (protects against scraping)
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    const search = (req.query.search as string | undefined)?.trim();
    const batch = req.query.batch ? Number(req.query.batch) : undefined;
    const department = (req.query.department as string | undefined)?.trim();
    const city = (req.query.city as string | undefined)?.trim();
    const company = (req.query.company as string | undefined)?.trim();
    const campus = (req.query.campus as string | undefined)?.trim();
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const offset = Number(req.query.offset) || 0;

    const conds = [
      eq(alumniProfiles.isProfilePublic, true),
      // For now, also show unverified — admin verification flow comes later.
      // Once verification is live, change to: eq(alumniProfiles.isVerified, true)
    ];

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
      })
      .from(alumniProfiles)
      .where(and(...conds))
      .orderBy(desc(alumniProfiles.lastActiveAt), alumniProfiles.fullName)
      .limit(limit)
      .offset(offset);

    // Empty skills array placeholder (skills join is added when alumni_skills is populated)
    const enriched = rows.map((r) => ({ ...r, skills: [] as string[] }));

    return ok(res, enriched);
  } catch (err) {
    return serverError(res, err);
  }
}
