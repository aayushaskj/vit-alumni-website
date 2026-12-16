import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, desc, sql, gte } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, posts, postLikes } from '@/db/schema';

export const dynamic = 'force-dynamic';

const CreatePostSchema = z.object({
  content: z.string().min(1).max(5000),
  imageUrl: z.string().url().optional().nullable(),
  linkUrl: z.string().url().optional().nullable(),
  category: z.enum(['general', 'career', 'tech', 'meetup', 'ama']).optional(),
});

export async function GET(req: Request) {
  // Public GET — no auth required for browsing; isLikedByMe is conditional
  const { userId } = await auth().catch(() => ({ userId: null }));

  try {
    let me: { id: string } | null = null;
    if (userId) {
      const result = await db
        .select({ id: alumniProfiles.id })
        .from(alumniProfiles)
        .where(eq(alumniProfiles.clerkUserId, userId))
        .limit(1);
      me = result[0] || null;
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get('limit')) || 30, 100);
    const offset = Number(searchParams.get('offset')) || 0;

    const rows = await db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        content: posts.content,
        imageUrl: posts.imageUrl,
        linkUrl: posts.linkUrl,
        category: posts.category,
        isPinned: posts.isPinned,
        likeCount: posts.likeCount,
        commentCount: posts.commentCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        authorName: alumniProfiles.fullName,
        authorPhoto: alumniProfiles.profileImageUrl,
        authorCompany: alumniProfiles.currentCompany,
        authorPosition: alumniProfiles.currentPosition,
        authorBatch: alumniProfiles.batchYear,
        isLikedByMe: me
          ? sql<boolean>`EXISTS (SELECT 1 FROM ${postLikes} WHERE ${postLikes.postId} = ${posts.id} AND ${postLikes.alumniId} = ${me.id})`
          : sql<boolean>`false`,
      })
      .from(posts)
      .innerJoin(alumniProfiles, eq(posts.authorId, alumniProfiles.id))
      // Public feed: only posts whose author has a public, >=30%-complete profile.
      .where(
        and(eq(alumniProfiles.isProfilePublic, true), gte(alumniProfiles.profileCompletionPct, 30))
      )
      .orderBy(desc(posts.isPinned), desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(
      rows.map((r) => {
        const { authorName, authorPhoto, authorCompany, authorPosition, authorBatch, ...post } = r;
        return {
          ...post,
          author: {
            id: r.authorId,
            name: authorName,
            photo: authorPhoto,
            company: authorCompany,
            position: authorPosition,
            batch: authorBatch,
          },
          isLikedByMe: !!r.isLikedByMe,
        };
      })
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);

    if (!me) {
      return NextResponse.json(
        { error: 'Profile not found — complete signup first' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = CreatePostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [post] = await db
      .insert(posts)
      .values({ authorId: me.id, ...parsed.data })
      .returning();

    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
