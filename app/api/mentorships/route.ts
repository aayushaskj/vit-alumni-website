// =====================================================================
// POST /api/mentorships — request mentorship from another alumnus
// GET  /api/mentorships — list my mentorship requests (sent + received)
// =====================================================================
// On POST we:
//   1. Insert the structured mentorship row (kept for analytics + status
//      tracking — accept/decline coming later)
//   2. Find or create a 1:1 conversation between mentee and mentor
//   3. Insert a first message (the mentee's pitch) into that conversation
//   4. Trigger Pusher events so the mentor sees it live in /messages
//   5. Send transactional emails to both parties — recipient's email links
//      directly to /messages?c=<conversationId>
// =====================================================================

import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq, or, desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import {
  alumniProfiles,
  mentorships,
  notifications,
  conversations,
  messages,
} from '@/db/schema';
import {
  mentorshipRequestSentEmail,
  mentorshipRequestReceivedEmail,
} from '@/lib/email';
import {
  conversationChannel,
  triggerEvent,
  userChannel,
} from '@/lib/pusher-server';

export const dynamic = 'force-dynamic';

// Single freeform pitch — the UI now collects one long text.
// Old "requestMessage" is gone. "goals" carries the whole thing.
const RequestSchema = z.object({
  mentorId: z.string().uuid(),
  goals: z.string().min(20, 'Tell them a little more — at least 20 characters.').max(2000),
});

async function findOrCreateConversation(meId: string, otherId: string) {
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

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json().catch(() => null);
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const [me] = await db
      .select({
        id: alumniProfiles.id,
        name: alumniProfiles.fullName,
        email: alumniProfiles.email,
        profileImageUrl: alumniProfiles.profileImageUrl,
        batchYear: alumniProfiles.batchYear,
        currentCompany: alumniProfiles.currentCompany,
        emailOnMentorship: alumniProfiles.emailOnMentorship,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) {
      return NextResponse.json(
        { error: 'Complete your profile first' },
        { status: 400 }
      );
    }

    if (parsed.data.mentorId === me.id) {
      return NextResponse.json(
        { error: "You can't request mentorship from yourself" },
        { status: 400 }
      );
    }

    const [mentor] = await db
      .select({
        id: alumniProfiles.id,
        name: alumniProfiles.fullName,
        email: alumniProfiles.email,
        emailOnMentorship: alumniProfiles.emailOnMentorship,
        isProfilePublic: alumniProfiles.isProfilePublic,
        profileCompletionPct: alumniProfiles.profileCompletionPct,
        isOpenToMentor: alumniProfiles.isOpenToMentor,
      })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.id, parsed.data.mentorId))
      .limit(1);
    if (!mentor) {
      return NextResponse.json({ error: 'Mentor not found' }, { status: 404 });
    }
    if (!mentor.isProfilePublic || mentor.profileCompletionPct < 30 || !mentor.isOpenToMentor) {
      return NextResponse.json(
        { error: 'This member is not currently open to mentorship requests' },
        { status: 403 }
      );
    }

    const [duplicate] = await db
      .select({ id: mentorships.id })
      .from(mentorships)
      .where(
        and(
          eq(mentorships.mentorId, mentor.id),
          eq(mentorships.menteeId, me.id),
          eq(mentorships.status, 'pending')
        )
      )
      .limit(1);
    if (duplicate) {
      return NextResponse.json(
        { error: 'You already have a pending mentorship request with this member' },
        { status: 409 }
      );
    }

    // 1. Insert structured mentorship row
    const [request] = await db
      .insert(mentorships)
      .values({
        mentorId: parsed.data.mentorId,
        menteeId: me.id,
        goals: parsed.data.goals,
        requestMessage: parsed.data.goals, // keep schema-compat; same content
      })
      .returning();

    // 2. Find or create the conversation thread
    const conv = await findOrCreateConversation(me.id, mentor.id);

    // 3. Post the request as the first message
    const messageBody = `Hi ${mentor.name.split(' ')[0]} — I'd like to request your mentorship.\n\n${parsed.data.goals}`;
    const [msg] = await db
      .insert(messages)
      .values({
        conversationId: conv.id,
        senderId: me.id,
        content: messageBody,
      })
      .returning();

    // Bump conversation's lastMessageAt so it sorts to the top
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, conv.id));

    // 4. In-app notification for the mentor
    await db.insert(notifications).values({
      recipientId: mentor.id,
      actorId: me.id,
      type: 'mentorship',
      title: `${me.name} requested mentorship`,
      body: parsed.data.goals.slice(0, 140),
      link: `/messages?c=${conv.id}`,
    });

    // Pusher: live push to the conversation channel + recipient's user channel
    void triggerEvent(conversationChannel(conv.id), 'message:new', {
      id: msg.id,
      conversationId: conv.id,
      senderId: me.id,
      senderName: me.name,
      senderImage: me.profileImageUrl,
      content: msg.content,
      createdAt: msg.createdAt,
    });
    void triggerEvent(userChannel(mentor.id), 'inbox:new', {
      conversationId: conv.id,
      preview: messageBody.slice(0, 140),
      from: { id: me.id, name: me.name, image: me.profileImageUrl },
      at: msg.createdAt,
    });

    // 5. Transactional emails — both link into the conversation
    if (me.emailOnMentorship) {
      void mentorshipRequestSentEmail({
        to: me.email,
        menteeName: me.name,
        mentorName: mentor.name,
        conversationId: conv.id,
      });
    }
    if (mentor.emailOnMentorship) {
      void mentorshipRequestReceivedEmail({
        to: mentor.email,
        mentorName: mentor.name,
        menteeName: me.name,
        menteeBatch: me.batchYear,
        menteeCompany: me.currentCompany,
        goals: parsed.data.goals,
        conversationId: conv.id,
      });
    }

    return NextResponse.json(
      { ...request, conversationId: conv.id },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/mentorships error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [me] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, userId))
      .limit(1);
    if (!me) return NextResponse.json([]);

    const { searchParams } = new URL(req.url);
    const direction = searchParams.get('direction') || 'all';

    const cond =
      direction === 'sent'
        ? eq(mentorships.menteeId, me.id)
        : direction === 'received'
        ? eq(mentorships.mentorId, me.id)
        : or(eq(mentorships.menteeId, me.id), eq(mentorships.mentorId, me.id))!;

    const rows = await db
      .select()
      .from(mentorships)
      .where(cond)
      .orderBy(desc(mentorships.createdAt));

    return NextResponse.json(rows);
  } catch (err) {
    console.error('GET /api/mentorships error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
