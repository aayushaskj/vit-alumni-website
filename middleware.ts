import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Pages that require sign-in (UI pages — API routes handle auth themselves).
const isProtectedPage = createRouteMatcher(['/profile(.*)', '/onboarding(.*)', '/messages(.*)', '/settings(.*)', '/referrals(.*)', '/connections(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedPage(req)) {
    const { userId } = await auth();
    if (!userId) {
      // Send unauthenticated visitors to /login (not Clerk's default 404).
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect_url', req.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
});

export const config = {
  matcher: [
    // Run on all paths except Next internals and static files.
    '/((?!_next|.*\\..*).*)',
    // And on all API/TRPC routes (so auth() works inside route handlers).
    '/(api|trpc)(.*)',
  ],
};
