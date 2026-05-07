import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtected = createRouteMatcher([
  '/profile(.*)',
  '/api/profile(.*)',
  '/api/jobs(.*)',
  '/api/events(.*)',
  '/api/connections(.*)',
  '/api/posts(.*)',
  '/api/notifications(.*)',
  '/api/referrals(.*)',
  '/api/alumni(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect();
});

export const config = {
  matcher: ['/((?!_next|.*\\..*|.*\\..*?).*)', '/(api|trpc)(.*)'],
};
