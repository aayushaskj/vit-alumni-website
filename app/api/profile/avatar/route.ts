// =====================================================================
// POST /api/profile/avatar — upload a new profile picture
// DELETE                  — revert to no avatar (clears profileImageUrl)
// =====================================================================
// Uses Vercel Blob for storage. Without BLOB_READ_WRITE_TOKEN set in
// the env, returns 503 (we don't fall back to anything risky).
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { put, del } from '@vercel/blob';
import { db } from '@/db';
import { alumniProfiles } from '@/db/schema';

export const dynamic = 'force-dynamic';
// Vercel Blob's `put` needs the Node runtime (not edge) for token-based auth.
export const runtime = 'nodejs';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: 'Image upload not configured. Contact support.' },
      { status: 503 }
    );
  }

  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use PNG, JPEG, WebP, or GIF.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: `File too large. Max ${MAX_BYTES / 1024 / 1024}MB.` },
        { status: 400 }
      );
    }

    const [me] = await db
      .select({ id: alumniProfiles.id, currentUrl: alumniProfiles.profileImageUrl })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 400 });
    }

    // Stable key per user — addRandomSuffix ensures we get a fresh URL each
    // upload (cache-busting), and lets us delete the old one cleanly.
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const safeExt = /^(png|jpe?g|webp|gif)$/i.test(ext) ? ext : 'png';
    const key = `avatars/${me.id}.${safeExt}`;

    const blob = await put(key, file, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.type,
    });

    const [updated] = await db
      .update(alumniProfiles)
      .set({ profileImageUrl: blob.url, updatedAt: new Date() })
      .where(eq(alumniProfiles.id, me.id))
      .returning({ profileImageUrl: alumniProfiles.profileImageUrl });

    // Best-effort cleanup of the previous blob (if it was on our store).
    if (me.currentUrl && me.currentUrl !== blob.url && me.currentUrl.includes('blob.vercel-storage.com')) {
      void del(me.currentUrl).catch(() => {});
    }

    return NextResponse.json({ profileImageUrl: updated.profileImageUrl });
  } catch (err) {
    console.error('POST /api/profile/avatar error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id, currentUrl: alumniProfiles.profileImageUrl })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) return NextResponse.json({ error: 'Profile not found' }, { status: 400 });

    await db
      .update(alumniProfiles)
      .set({ profileImageUrl: null, updatedAt: new Date() })
      .where(eq(alumniProfiles.id, me.id));

    if (me.currentUrl && me.currentUrl.includes('blob.vercel-storage.com')) {
      void del(me.currentUrl).catch(() => {});
    }

    return NextResponse.json({ profileImageUrl: null });
  } catch (err) {
    console.error('DELETE /api/profile/avatar error:', err);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
