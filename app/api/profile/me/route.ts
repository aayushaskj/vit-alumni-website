import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    const email =
      user?.emailAddresses?.find((e) => e.id === user?.primaryEmailAddressId)
        ?.emailAddress || '';

    // TODO: Fetch from database using userId
    // For now, return a minimal profile
    const profile = {
      id: userId,
      clerkUserId: userId,
      email,
      fullName: user?.fullName || '',
      phoneNumber: user?.phoneNumbers?.[0]?.phoneNumber || undefined,
      isVerified: true,
      isOpenToMentor: false,
      isOpenToReferrals: false,
      isProfilePublic: true,
      profileCompletionPct: 30,
    };

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error in GET /api/profile/me:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    // TODO: Update profile in database
    // For now, just return the updated data
    const updatedProfile = {
      id: userId,
      clerkUserId: userId,
      ...data,
    };

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error('Error in PATCH /api/profile/me:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
