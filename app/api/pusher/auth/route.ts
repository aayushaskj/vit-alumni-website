// Pusher channel auth — gates private channels by Clerk identity.
// Allows: private-user-<myAlumniId> and private-conv-<id> if I'm a participant.

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { eq, or, and } from 'drizzle-orm';
import { db } from '@/db';
import { alumniProfiles, conversations } from '@/db/schema';
import { getPusherServer } from '@/lib/pusher-server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const socketId = form?.get('socket_id')?.toString();
  const channelName = form?.get('channel_name')?.toString();
  if (!socketId || !channelName) {
    return NextResponse.json({ error: 'Missing socket_id or channel_name' }, { status: 400 });
  }

  const [me] = await db
    .select({ id: alumniProfiles.id })
    .from(alumniProfiles)
    .where(eq(alumniProfiles.clerkUserId, userId))
    .limit(1);
  if (!me) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

  // user channel
  if (channelName.startsWith('private-user-')) {
    const targetId = channelName.replace('private-user-', '');
    if (targetId !== me.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  } else if (channelName.startsWith('private-conv-')) {
    const convId = channelName.replace('private-conv-', '');
    const [conv] = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(
          eq(conversations.id, convId),
          or(eq(conversations.participant1Id, me.id), eq(conversations.participant2Id, me.id))
        )
      )
      .limit(1);
    if (!conv) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  } else {
    return NextResponse.json({ error: 'Unknown channel type' }, { status: 400 });
  }

  const pusher = getPusherServer();
  if (!pusher) {
    return NextResponse.json({ error: 'Pusher not configured' }, { status: 503 });
  }

  const authResponse = pusher.authorizeChannel(socketId, channelName);
  return NextResponse.json(authResponse);
}
