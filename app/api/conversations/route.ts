// =====================================================================
// GET /api/conversations          — my conversations, newest first
// POST /api/conversations         — get-or-create with another alumnus
//                                   { participantId: <alumni uuid> }
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, or, desc, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { alumniProfiles, conversations, messages } from '@/db/schema';

export const dynamic = 'force-dynamic';

const CreateSchema = z.object({
  participantId: z.string().uuid(),
});

async function findOrCreateConversation(meId: string, otherId: string) {
  // Canonical ordering — keeps unique index meaningful regardless of caller order.
  const [a, b] = meId < otherId ? [meId, otherId] : [otherId, meId];

  const existing = await db
    .select()
    .from(conversations)
    .where(
      and(eq(conversations.participant1Id, a), eq(conversations.participant2Id, b))
    )
    .limit(1);
  if (existing[0]) return existing[0];

  const [created] = await db
    .insert(conversations)
    .values({ participant1Id: a, participant2Id: b })
    .returning();
  return created;
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [me] = await db
    .select({ id: alumniProfiles.id })
    .from(alumniProfiles)
    .where(eq(alumniProfiles.clerkUserId, userId))
    .limit(1);
  if (!me) return NextResponse.json([]);

  // For each conversation I'm in, return the other participant's info,
  // last message, and unread count. Filter out self-conversations
  // (legacy rows where participant1 == participant2).
  const rows = await db
    .select({
      id: conversations.id,
      lastMessageAt: conversations.lastMessageAt,
      createdAt: conversations.createdAt,
      participant1Id: conversations.participant1Id,
      participant2Id: conversations.participant2Id,
    })
    .from(conversations)
    .where(
      and(
        or(eq(conversations.participant1Id, me.id), eq(conversations.participant2Id, me.id))!,
        sql`${conversations.participant1Id} <> ${conversations.participant2Id}`
      )
    )
    .orderBy(desc(conversations.lastMessageAt), desc(conversations.createdAt))
    .limit(100);

  if (rows.length === 0) return NextResponse.json([]);

  const otherIds = rows.map((r) => (r.participant1Id === me.id ? r.participant2Id : r.participant1Id));
  const others = await db
    .select({
      id: alumniProfiles.id,
      fullName: alumniProfiles.fullName,
      profileImageUrl: alumniProfiles.profileImageUrl,
      currentCompany: alumniProfiles.currentCompany,
      currentPosition: alumniProfiles.currentPosition,
      batchYear: alumniProfiles.batchYear,
      lastActiveAt: alumniProfiles.lastActiveAt,
    })
    .from(alumniProfiles)
    .where(or(...otherIds.map((id) => eq(alumniProfiles.id, id))));
  const otherById = new Map(others.map((o) => [o.id, o]));

  // Last message + unread count per conversation
  const lastMsgRows = await db
    .select({
      conversationId: messages.conversationId,
      content: messages.content,
      senderId: messages.senderId,
      isRead: messages.isRead,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(or(...rows.map((r) => eq(messages.conversationId, r.id))))
    .orderBy(desc(messages.createdAt))
    .limit(1000);

  const lastByConv = new Map<string, (typeof lastMsgRows)[number]>();
  const unreadByConv = new Map<string, number>();
  for (const m of lastMsgRows) {
    if (!lastByConv.has(m.conversationId)) lastByConv.set(m.conversationId, m);
    if (!m.isRead && m.senderId !== me.id) {
      unreadByConv.set(m.conversationId, (unreadByConv.get(m.conversationId) || 0) + 1);
    }
  }

  const result = rows.map((r) => {
    const otherId = r.participant1Id === me.id ? r.participant2Id : r.participant1Id;
    const other = otherById.get(otherId);
    const last = lastByConv.get(r.id);
    return {
      id: r.id,
      otherUser: other || { id: otherId, fullName: 'Unknown' },
      lastMessage: last ? { content: last.content, senderId: last.senderId, createdAt: last.createdAt } : null,
      unreadCount: unreadByConv.get(r.id) || 0,
      lastMessageAt: r.lastMessageAt,
      createdAt: r.createdAt,
    };
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json().catch(() => null);
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) return NextResponse.json({ error: 'Complete your profile first' }, { status: 400 });

    if (parsed.data.participantId === me.id) {
      return NextResponse.json({ error: "You can't message yourself" }, { status: 400 });
    }

    // Verify the other party exists
    const [other] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.id, parsed.data.participantId))
      .limit(1);
    if (!other) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const conv = await findOrCreateConversation(me.id, other.id);
    return NextResponse.json(conv, { status: 201 });
  } catch (err) {
    console.error('POST /api/conversations error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
