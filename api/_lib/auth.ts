// Server-side auth helper — verifies Clerk session token from API requests.
// Used in api/* serverless functions.

import { createClerkClient, verifyToken } from '@clerk/backend';
import type { VercelRequest } from '@vercel/node';

export const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

export type AuthedUser = {
  clerkUserId: string;
  email: string;
};

/**
 * Verifies the Clerk session token from the Authorization header.
 * Returns the authenticated user, or null if the token is missing/invalid.
 */
export async function authenticate(req: VercelRequest): Promise<AuthedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;

  const token = authHeader.replace('Bearer ', '');

  try {
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY!,
    });

    if (!payload.sub) return null;

    // Fetch user details from Clerk to get email
    const user = await clerk.users.getUser(payload.sub);
    const email = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress;

    if (!email) return null;

    return {
      clerkUserId: payload.sub,
      email,
    };
  } catch (err) {
    console.error('Auth verification failed:', err);
    return null;
  }
}

/**
 * Convenience wrapper — returns 401 response data if unauthenticated.
 */
export function unauthorizedResponse() {
  return { error: 'Unauthorized', status: 401 };
}
