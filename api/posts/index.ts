// =====================================================================
// GET  /api/posts  — list recent posts (community feed)
// POST /api/posts  — create a post
// =====================================================================

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq, desc, sql } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../_lib/auth';
import { db, alumniProfiles, posts, postLikes } from '../_lib/db';
import { ok, created, methodNotAllowed, unauthorized, badRequest, serverError } from '../_lib/respond';

const CreatePostSchema = z.object({
  content: z.string().min(1).max(5000),
  imageUrl: z.string().url().optional().nullable(),
  linkUrl: z.string().url().optional().nullable(),
  category: z.enum(['general', 'career', 'tech', 'meetup', 'ama']).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authed = await authenticate(req);
  if (!authed) return unauthorized(res);

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, authed.clerkUserId))
      .limit(1);
    if (!me) return badRequest(res, 'Complete your profile first');

    if (req.method === 'GET') {
      const limit = Math.min(Number(req.query.limit) || 30, 100);
      const offset = Number(req.query.offset) || 0;

      const rows = await db
        .select({
          post: posts,
          authorName: alumniProfiles.fullName,
          authorPhoto: alumniProfiles.profileImageUrl,
          authorCompany: alumniProfiles.currentCompany,
          authorPosition: alumniProfiles.currentPosition,
          isLikedByMe: sql<boolean>`EXISTS (SELECT 1 FROM ${postLikes} WHERE ${postLikes.postId} = ${posts.id} AND ${postLikes.alumniId} = ${me.id})`,
        })
        .from(posts)
        .leftJoin(alumniProfiles, eq(posts.authorId, alumniProfiles.id))
        .orderBy(desc(posts.isPinned), desc(posts.createdAt))
        .limit(limit)
        .offset(offset);

      return ok(
        res,
        rows.map((r) => ({
          ...r.post,
          author: {
            name: r.authorName,
            photo: r.authorPhoto,
            company: r.authorCompany,
            position: r.authorPosition,
          },
          isLikedByMe: !!r.isLikedByMe,
        }))
      );
    }

    if (req.method === 'POST') {
      const parsed = CreatePostSchema.safeParse(req.body);
      if (!parsed.success) return badRequest(res, 'Invalid input', parsed.error.flatten());

      const [post] = await db
        .insert(posts)
        .values({ authorId: me.id, ...parsed.data })
        .returning();

      return created(res, post);
    }

    return methodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    return serverError(res, err);
  }
}
