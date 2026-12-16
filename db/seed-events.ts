// =====================================================================
// One-shot seed — inserts 5 sample upcoming events into the DB.
// =====================================================================
// Why: an empty events page is worse than no events page — it makes
// the platform feel dead. Seeding 5 plausible upcoming events across
// India's main tech cities + a virtual webinar gives first-time
// visitors something to engage with on day one.
//
// Each event is hosted by a seed alumnus (db/seed-alumni.ts), so this
// must run AFTER the alumni seed.
//
// Run:
//   npm run db:seed-events
//
// Idempotent: each event has a stable `seed:<key>` token in its
// description. Reruns skip rows whose description starts with the
// same token.
// =====================================================================

import 'dotenv/config';

// HARD GUARD: these scripts insert fake sample data. Refuse to run unless
// explicitly opted in for a non-production environment. The check runs
// before the DB module is imported (dynamic import in main()).
if (process.env.ALLOW_SEED !== 'true' || process.env.NODE_ENV === 'production') {
  console.error(
    'Refusing to seed: set ALLOW_SEED=true and ensure NODE_ENV is not "production" ' +
      '(never run this against a production database).'
  );
  process.exit(1);
}
import { eq, ilike } from 'drizzle-orm';
import { alumniProfiles, events } from './schema';

interface SeedEvent {
  key: string; // unique slug, used to detect existing rows
  title: string;
  description: string;
  eventType: 'meetup' | 'reunion' | 'webinar' | 'workshop';
  city: string | null;
  venue: string | null;
  isVirtual: boolean;
  meetingUrl?: string | null;
  // Days from now until startsAt (so the seed always has fresh dates)
  inDays: number;
  startHour: number; // 24-hour
  durationHours: number;
  maxAttendees?: number | null;
  // clerkUserId of the organizer (seed_<handle> from seed-alumni)
  organizerClerkId: string;
}

const SEED_EVENTS: SeedEvent[] = [
  {
    key: 'blr-founders-meetup',
    title: 'VIT Bangalore Meetup #4 — Founders’ Edition',
    description:
      "An evening of conversations with VITians who've built (and broken) startups. " +
      'Three lightning talks, one panel on early-stage hiring, and a long networking ' +
      'window over coffee + dinner. Expect 50–70 alumni — engineers, PMs, founders, VCs. ' +
      'Bring questions, not pitches.',
    eventType: 'meetup',
    city: 'Bangalore',
    venue: 'Razorpay HQ, Koramangala',
    isVirtual: false,
    inDays: 14,
    startHour: 18, // 6 PM
    durationHours: 4,
    maxAttendees: 80,
    organizerClerkId: 'seed_aarav-mehta-2018',
  },
  {
    key: 'nvidia-fireside-virtual',
    title: 'Fireside Chat: Building GPU Architectures at NVIDIA',
    description:
      'A 60-minute virtual fireside with Rahul Shenoy (VIT Vellore ’16), Staff Engineer ' +
      'at NVIDIA working on the Hopper successor. We’ll cover what hardware-software ' +
      'co-design actually looks like, how to break into the field from a CS or EC ' +
      'background, and what the next 5 years of AI accelerator design will look like. ' +
      '30 min talk + 30 min open Q&A. Recording shared with all RSVPs.',
    eventType: 'webinar',
    city: null,
    venue: null,
    isVirtual: true,
    meetingUrl: 'https://meet.google.com/vit-fireside-nvidia',
    inDays: 9,
    startHour: 19, // 7 PM IST
    durationHours: 1,
    maxAttendees: 200,
    organizerClerkId: 'seed_rahul-shenoy-2016',
  },
  {
    key: 'pune-ai-workshop',
    title: 'Pune VITians: AI for Builders Workshop',
    description:
      'Hands-on Saturday afternoon workshop. Bring your laptop. We’ll build a real ' +
      'app end-to-end using Sarvam AI + open-source LLMs — the same stack we use to ' +
      'ship products at our companies. Limited to 30 people so everyone gets help. ' +
      'Coffee + lunch covered. All experience levels welcome.',
    eventType: 'workshop',
    city: 'Pune',
    venue: 'CoLab Spaces, Baner',
    isVirtual: false,
    inDays: 18,
    startHour: 14, // 2 PM
    durationHours: 4,
    maxAttendees: 30,
    organizerClerkId: 'seed_siddharth-kulkarni-2019',
  },
  {
    key: 'hyderabad-mixer',
    title: 'Hyderabad VITian Mixer',
    description:
      'Casual weekend evening at a rooftop bar in Jubilee Hills. No agenda, no ' +
      'speakers — just VITians from across batches catching up. Especially great ' +
      'if you’re new to Hyderabad or moved here recently. Snacks on us; drinks on ' +
      'your own tab. Open to all batches and partners.',
    eventType: 'meetup',
    city: 'Hyderabad',
    venue: 'The Park, Somajiguda',
    isVirtual: false,
    inDays: 22,
    startHour: 19,
    durationHours: 3,
    maxAttendees: 60,
    organizerClerkId: 'seed_karthik-reddy-2015',
  },
  {
    key: 'mumbai-finance-brunch',
    title: 'Mumbai VIT Brunch — Finance & Founders',
    description:
      'A Sunday brunch for VITians in finance, fintech, and PE/VC. Half informal ' +
      'networking, half structured roundtable on “what good looks like in early-stage ' +
      'finance hires.” If you’re hiring or job-hunting in this space, this is your ' +
      'crowd. Co-hosted with the IIT Bombay Alumni Finance Club.',
    eventType: 'meetup',
    city: 'Mumbai',
    venue: 'Bombay Canteen, Lower Parel',
    isVirtual: false,
    inDays: 30,
    startHour: 11,
    durationHours: 3,
    maxAttendees: 45,
    organizerClerkId: 'seed_rohan-shah-2016',
  },
];

function tokenFor(key: string): string {
  return `[seed:${key}]`;
}

function makeDescription(e: SeedEvent): string {
  // Embed the token at the END so the public-facing copy reads cleanly
  // but our seed lookup still works. We'll search via ilike '%token%'.
  return `${e.description}\n\n${tokenFor(e.key)}`;
}

async function main() {
  const { db } = await import('./index');
  let inserted = 0;
  let skipped = 0;

  for (const e of SEED_EVENTS) {
    const token = tokenFor(e.key);

    // Skip if an event with this token already exists.
    const existing = await db
      .select({ id: events.id })
      .from(events)
      .where(ilike(events.description, `%${token}%`))
      .limit(1);
    if (existing.length > 0) {
      skipped++;
      continue;
    }

    // Look up the organizer's profile.id by their seed clerkUserId.
    const [organizer] = await db
      .select({ id: alumniProfiles.id, name: alumniProfiles.fullName })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, e.organizerClerkId))
      .limit(1);

    if (!organizer) {
      console.warn(
        `⚠ Organizer not found for ${e.key} (clerkUserId=${e.organizerClerkId}). ` +
          'Run `npm run db:seed-alumni` first.'
      );
      continue;
    }

    // Compute start/end timestamps relative to today, snapped to startHour.
    const startsAt = new Date();
    startsAt.setDate(startsAt.getDate() + e.inDays);
    startsAt.setHours(e.startHour, 0, 0, 0);
    const endsAt = new Date(startsAt.getTime() + e.durationHours * 3600 * 1000);

    await db.insert(events).values({
      organizerId: organizer.id,
      title: e.title,
      description: makeDescription(e),
      coverImageUrl: null,
      eventType: e.eventType,
      city: e.city,
      venue: e.venue,
      isVirtual: e.isVirtual,
      meetingUrl: e.meetingUrl ?? null,
      startsAt,
      endsAt,
      maxAttendees: e.maxAttendees ?? null,
      isPublished: true,
    });
    console.log(
      `+ ${e.title}  (${e.city || 'Virtual'}, in ${e.inDays}d, hosted by ${organizer.name})`
    );
    inserted++;
  }

  console.log(`✓ Inserted ${inserted}, skipped ${skipped} existing.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
