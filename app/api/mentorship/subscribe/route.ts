import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Retired: this was an unauthenticated write endpoint with no UI caller.
// Mentorship interest is captured via profiles (isSeekingMentor) instead.
export async function POST() {
  return NextResponse.json(
    { error: 'This endpoint has been retired. Create a profile and mark yourself as seeking a mentor.' },
    { status: 410 }
  );
}
