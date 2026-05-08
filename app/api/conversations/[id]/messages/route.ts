// =====================================================================
// GET  /api/conversations/[id]/messages — full thread (asc)
// POST /api/conversations/[id]/messages — send a message in this thread
// PATCH /api/conversations/[id]/messages — mark all as read
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, or, asc, desc, ne, gt } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, conversations, messages, notifications } from '@/db/schema';
import { conversationChannel, triggerEvent, userChannel } from '@/lib/pusher-server';
import { newMessageEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const SendSchema = z.object({
  content: z.string().min(1).max(5000),
});

async function loadConversationFor(meId: string, convId: string) {
  const [conv] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, convId),
        or(eq(conversations.participant1Id, meId), eq(conversations.participant2Id, meId))
      )
    )
    .limit(1);
  return conv || null;
}

async function getMe(userId: string) {
  const [me] = await db
    .select({
      id: alumniProfiles.id,
      fullName: alumniProfiles.fullName,
      profileImageUrl: alumniProfiles.profileImageUrl,
      batchYear: alumniProfiles.batchYear,
      currentCompany: alumniProfiles.currentCompany,
    })
    .from(alumniProfiles)
    .where(eq(alumniProfiles.clerkUserId, userId))
    .limit(1);
  return me || null;
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const me = await getMe(userId);
  if (!me) return NextResponse.json({ error: 'Profile not found' }, { status: 400 });

  const conv = await loadConversationFor(me.id, params.id);
  if (!conv) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conv.id))
    .orderBy(asc(messages.createdAt))
    .limit(500);

  return NextResponse.json(rows);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json().catch(() => null);
    const parsed = SendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const me = await getMe(userId);
    if (!me) return NextResponse.json({ error: 'Profile not found' }, { status: 400 });

    const conv = await loadConversationFor(me.id, params.id);
    if (!conv) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const otherId = conv.participant1Id === me.id ? conv.participant2Id : conv.participant1Id;

    const [msg] = await db
      .insert(messages)
      .values({
        conversationId: conv.id,
        senderId: me.id,
        content: parsed.data.content,
      })
      .returning();

    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, conv.id));

    // Notify recipient in-app (notification bell)
    void db.insert(notifications).values({
      recipientId: otherId,
      actorId: me.id,
      type: 'message',
      title: `New message from ${me.fullName}`,
      body: parsed.data.content.slice(0, 140),
      link: `/messages?c=${conv.id}`,
    }).catch(() => {});

    // Pusher: live push to the conversation channel + recipient's user channel
    void triggerEvent(conversationChannel(conv.id), 'message:new', {
      id: msg.id,
      conversationId: conv.id,
      senderId: me.id,
      senderName: me.fullName,
      senderImage: me.profileImageUrl,
      content: msg.content,
      createdAt: msg.createdAt,
    });
    void triggerEvent(userChannel(otherId), 'inbox:new', {
      conversationId: conv.id,
      preview: parsed.data.content.slice(0, 140),
      from: { id: me.id, name: me.fullName, image: me.profileImageUrl },
      at: msg.createdAt,
    });

    // Email: send only if recipient has no UNREAD messages from me in the last
    // 15 minutes. This prevents reply storms from emailing 10x but still
    // surfaces a fresh ping after silence.
    void (async () => {
      try {
        const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);
        const [recent] = await db
          .select({ id: messages.id })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, conv.id),
              eq(messages.senderId, me.id),
              eq(messages.isRead, false),
              gt(messages.createdAt, fifteenMinAgo),
              ne(messages.id, msg.id)
            )
          )
          .limit(1);
        if (recent) return; // already pinged recently — skip

        const [recipient] = await db
          .select({
            email: alumniProfiles.email,
            fullName: alumniProfiles.fullName,
            emailOnMessage: alumniProfiles.emailOnMessage,
          })
          .from(alumniProfiles)
          .where(eq(alumniProfiles.id, otherId))
          .limit(1);
        if (!recipient || !recipient.emailOnMessage) return;

        await newMessageEmail({
          to: recipient.email,
          recipientName: recipient.fullName,
          senderName: me.fullName,
          senderBatch: me.batchYear,
          senderCompany: me.currentCompany,
          preview: parsed.data.content.slice(0, 280),
          conversationId: conv.id,
        });
      } catch (err) {
        console.error('[messages] email send failed:', err);
      }
    })();

    return NextResponse.json(msg, { status: 201 });
  } catch (err) {
    console.error('POST /api/conversations/[id]/messages error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Mark all messages from the OTHER participant as read.
export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const me = await getMe(userId);
  if (!me) return NextResponse.json({ error: 'Profile not found' }, { status: 400 });

  const conv = await loadConversationFor(me.id, params.id);
  if (!conv) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await db
    .update(messages)
    .set({ isRead: true, readAt: new Date() })
    .where(
      and(
        eq(messages.conversationId, conv.id),
        ne(messages.senderId, me.id),
        eq(messages.isRead, false)
      )
    );

  // Tell the sender we read it (delivery indicator)
  const otherId = conv.participant1Id === me.id ? conv.participant2Id : conv.participant1Id;
  void triggerEvent(conversationChannel(conv.id), 'message:read', { byUserId: me.id });
  void triggerEvent(userChannel(otherId), 'inbox:read', { conversationId: conv.id });

  return NextResponse.json({ ok: true });
}
