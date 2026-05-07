// =====================================================================
// POST   /api/posts/[id]/like  — like/unlike toggle
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, sql } from 'drizzle-orm';
import { authenticate } from '../../_lib/auth';
import { db, alumniProfiles, posts, postLikes } from '../../_lib/db';
import { ok, methodNotAllowed, unauthorized, badRequest, notFound, serverError } from '../../_lib/respond';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  const postId = req.query.id as string;
  if (!postId) return notFound(res);

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Complete your profile first');

    const [existing] = await db
      .select()
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.alumniId, me.id)))
      .limit(1);

    if (existing) {
      await db
        .delete(postLikes)
        .where(and(eq(postLikes.postId, postId), eq(postLikes.alumniId, me.id)));
      await db.update(posts).set({ likeCount: sql`GREATEST(${posts.likeCount} - 1, 0)` }).where(eq(posts.id, postId));
      return ok(res, { liked: false });
    } else {
      await db.insert(postLikes).values({ postId, alumniId: me.id });
      await db.update(posts).set({ likeCount: sql`${posts.likeCount} + 1` }).where(eq(posts.id, postId));
      return ok(res, { liked: true });
    }
  } catch (err) {
    return serverError(res, err);
  }
}
