import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Pages that require sign-in. API routes handle auth themselves
// (so they can return clean 401 JSON instead of Clerk's default redirect/404).
const isProtectedPage = createRouteMatcher([
  '/profile(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedPage(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Run on all paths except Next internals and static files,
    // plus all API/TRPC routes (so auth() works inside them).
    '/((?!_next|.*\\..*).*)',
    '/(api|trpc)(.*)',
  ],
};
