import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles } from '@/db/schema';
import { welcomeEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

// Validation schema for PATCH
const UpdateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phoneNumber: z.string().max(20).optional().nullable(),
  countryCode: z.string().max(6).optional(),
  campus: z.enum(['Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius']).optional(),
  batchYear: z.number().int().min(1984).max(2030).optional(),
  department: z.string().max(120).optional().nullable(),
  degree: z.string().max(60).optional().nullable(),
  registrationNumber: z.string().max(40).optional().nullable(),
  currentCompany: z.string().max(120).optional().nullable(),
  currentPosition: z.string().max(120).optional().nullable(),
  industry: z.string().max(60).optional().nullable(),
  yearsOfExperience: z.number().int().min(0).max(60).optional(),
  city: z.string().max(80).optional().nullable(),
  state: z.string().max(80).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  bio: z.string().max(2000).optional().nullable(),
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
  emailOnMessage: z.boolean().optional(),
  emailOnRsvp: z.boolean().optional(),
  emailOnMentorship: z.boolean().optional(),
  emailOnReferral: z.boolean().optional(),
  emailDigest: z.boolean().optional(),
});

function calcCompletion(p: Record<string, unknown>): number {
  const fields = [
    'fullName', 'phoneNumber', 'campus', 'batchYear', 'department',
    'currentCompany', 'currentPosition', 'city', 'bio', 'profileImageUrl', 'linkedinUrl',
  ];
  const filled = fields.filter((f) => {
    const v = p[f];
    return v !== null && v !== undefined && String(v).length > 0;
  }).length;
  return Math.round((filled / fields.length) * 100);
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find existing profile
    let [profile] = await db
      .select()
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    // Auto-create on first call
    if (!profile) {
      const clerkUser = await currentUser();
      if (!clerkUser) {
        return NextResponse.json({ error: 'Clerk user not found' }, { status: 404 });
      }
      const email =
        clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)
          ?.emailAddress || '';
      if (!email) {
        return NextResponse.json({ error: 'Email not available from Clerk' }, { status: 400 });
      }

      const fullName =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
        email.split('@')[0];

      const inserted = await db
        .insert(alumniProfiles)
        .values({
          clerkUserId: userId,
          email,
          fullName,
          campus: 'Vellore',
          profileImageUrl: clerkUser.imageUrl || null,
          // Hidden until onboarding lifts completion to >=60 (see PATCH) or
          // the member explicitly publishes — abandoned signups must not
          // appear in the public directory.
          isProfilePublic: false,
          profileCompletionPct: 0,
        })
        .returning();
      profile = inserted[0];

      // Fire-and-forget welcome email on first profile create
      void welcomeEmail({ to: email, firstName: fullName });
    }

    // Fire-and-forget last_active_at update
    void db
      .update(alumniProfiles)
      .set({ lastActiveAt: new Date() })
      .where(eq(alumniProfiles.id, profile.id))
      .catch((err) => console.error('[profile/me] lastActiveAt update failed:', err));

    return NextResponse.json(profile);
  } catch (error) {
    console.error('GET /api/profile/me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = UpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: 'Profile not found — call GET first to initialize' },
        { status: 404 }
      );
    }

    const merged = { ...existing, ...parsed.data };
    const completion = calcCompletion(merged);

    // Onboarding completion publishes the profile: crossing 60% for the
    // first time without an explicit visibility choice flips it public.
    // A later manual hide sends explicit isProfilePublic:false while
    // completion is already >=60, so it is never overridden here.
    const publishOnOnboardingComplete =
      completion >= 60 &&
      parsed.data.isProfilePublic === undefined &&
      existing.profileCompletionPct < 60;

    const [updated] = await db
      .update(alumniProfiles)
      .set({
        ...parsed.data,
        ...(publishOnOnboardingComplete ? { isProfilePublic: true } : {}),
        profileCompletionPct: completion,
        updatedAt: new Date(),
      })
      .where(eq(alumniProfiles.id, existing.id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH /api/profile/me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
