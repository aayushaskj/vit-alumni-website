// =====================================================================
// VIT Alumni Network — Drizzle ORM Schema
// =====================================================================
// This is the TypeScript schema for our Neon Postgres database.
// Mirrors db/schema.sql. Use `npm run db:push` to sync changes to DB.
// =====================================================================

import { pgTable, text, uuid, integer, boolean, timestamp, doublePrecision, date, primaryKey, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// ---------------------------------------------------------------------
// 1. ALUMNI PROFILES
// ---------------------------------------------------------------------
export const alumniProfiles = pgTable('alumni_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').notNull().unique(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  phoneNumber: text('phone_number'),
  countryCode: text('country_code').default('+91'),

  campus: text('campus').notNull().default('Vellore'),
  batchYear: integer('batch_year'),
  department: text('department'),
  degree: text('degree'),
  registrationNumber: text('registration_number'),

  currentCompany: text('current_company'),
  currentPosition: text('current_position'),
  industry: text('industry'),
  yearsOfExperience: integer('years_of_experience'),

  city: text('city'),
  state: text('state'),
  country: text('country').default('India'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),

  bio: text('bio'),
  profileImageUrl: text('profile_image_url'),
  coverImageUrl: text('cover_image_url'),
  resumeUrl: text('resume_url'),

  linkedinUrl: text('linkedin_url'),
  githubUrl: text('github_url'),
  twitterUrl: text('twitter_url'),
  personalWebsite: text('personal_website'),

  isVerified: boolean('is_verified').notNull().default(false),
  isOpenToMentor: boolean('is_open_to_mentor').notNull().default(false),
  isOpenToReferrals: boolean('is_open_to_referrals').notNull().default(false),
  isSeekingMentor: boolean('is_seeking_mentor').notNull().default(false),
  isSeekingJobs: boolean('is_seeking_jobs').notNull().default(false),
  isProfilePublic: boolean('is_profile_public').notNull().default(true),
  profileCompletionPct: integer('profile_completion_pct').notNull().default(0),

  // Notification preferences — default everything ON so existing users don't
  // suddenly stop getting expected emails. Users opt-out via /settings.
  emailOnMessage: boolean('email_on_message').notNull().default(true),
  emailOnRsvp: boolean('email_on_rsvp').notNull().default(true),
  emailOnMentorship: boolean('email_on_mentorship').notNull().default(true),
  emailOnReferral: boolean('email_on_referral').notNull().default(true),
  emailDigest: boolean('email_digest').notNull().default(true),

  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }),
});

// ---------------------------------------------------------------------
// 2. SKILLS
// ---------------------------------------------------------------------
export const skills = pgTable('skills', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  category: text('category'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const alumniSkills = pgTable('alumni_skills', {
  alumniId: uuid('alumni_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  skillId: uuid('skill_id').notNull().references(() => skills.id, { onDelete: 'cascade' }),
}, (t) => ({
  pk: primaryKey({ columns: [t.alumniId, t.skillId] }),
}));

// ---------------------------------------------------------------------
// 3. WORK EXPERIENCE & EDUCATION
// ---------------------------------------------------------------------
export const workExperience = pgTable('work_experience', {
  id: uuid('id').primaryKey().defaultRandom(),
  alumniId: uuid('alumni_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  company: text('company').notNull(),
  position: text('position').notNull(),
  location: text('location'),
  startDate: date('start_date'),
  endDate: date('end_date'),
  description: text('description'),
  isCurrent: boolean('is_current').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const education = pgTable('education', {
  id: uuid('id').primaryKey().defaultRandom(),
  alumniId: uuid('alumni_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  institution: text('institution').notNull(),
  degree: text('degree').notNull(),
  fieldOfStudy: text('field_of_study'),
  startYear: integer('start_year'),
  endYear: integer('end_year'),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------
// 4. CONNECTIONS
// ---------------------------------------------------------------------
export const connections = pgTable('connections', {
  id: uuid('id').primaryKey().defaultRandom(),
  requesterId: uuid('requester_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  recipientId: uuid('recipient_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('pending'),
  message: text('message'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  respondedAt: timestamp('responded_at', { withTimezone: true }),
}, (t) => ({
  uniq: uniqueIndex('connections_unique').on(t.requesterId, t.recipientId),
}));

// ---------------------------------------------------------------------
// 5. MESSAGING
// ---------------------------------------------------------------------
export const conversations = pgTable('conversations', {
  id: uuid('id').primaryKey().defaultRandom(),
  participant1Id: uuid('participant_1_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  participant2Id: uuid('participant_2_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  lastMessageAt: timestamp('last_message_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  uniq: uniqueIndex('conversations_unique').on(t.participant1Id, t.participant2Id),
}));

export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  conversationId: uuid('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  senderId: uuid('sender_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  // Speeds up the thread fetch (asc by createdAt) and unread-count lookups.
  byConversation: index('messages_conv_created_idx').on(t.conversationId, t.createdAt),
  byConversationUnread: index('messages_conv_unread_idx').on(t.conversationId, t.isRead),
}));

// ---------------------------------------------------------------------
// 6. JOBS & REFERRALS
// ---------------------------------------------------------------------
export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  postedBy: uuid('posted_by').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  company: text('company').notNull(),
  companyLogoUrl: text('company_logo_url'),
  location: text('location'),
  isRemote: boolean('is_remote').notNull().default(false),
  jobType: text('job_type').notNull(),
  experienceMin: integer('experience_min'),
  experienceMax: integer('experience_max'),
  salaryMin: integer('salary_min'),
  salaryMax: integer('salary_max'),
  salaryCurrency: text('salary_currency').default('INR'),
  description: text('description').notNull(),
  requiredSkills: text('required_skills').array(),
  applyUrl: text('apply_url'),
  acceptsReferrals: boolean('accepts_referrals').notNull().default(true),
  isActive: boolean('is_active').notNull().default(true),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  viewCount: integer('view_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const referralRequests = pgTable('referral_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id').references(() => jobs.id, { onDelete: 'set null' }),
  requesterId: uuid('requester_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  referrerId: uuid('referrer_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  company: text('company').notNull(),
  positionTitle: text('position_title'),
  message: text('message').notNull(),
  resumeUrl: text('resume_url'),
  status: text('status').notNull().default('pending'),
  responseMessage: text('response_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  respondedAt: timestamp('responded_at', { withTimezone: true }),
});

// ---------------------------------------------------------------------
// 7. EVENTS & RSVPs
// ---------------------------------------------------------------------
export const events = pgTable('events', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizerId: uuid('organizer_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  coverImageUrl: text('cover_image_url'),
  eventType: text('event_type').notNull(),
  city: text('city'),
  venue: text('venue'),
  isVirtual: boolean('is_virtual').notNull().default(false),
  meetingUrl: text('meeting_url'),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  maxAttendees: integer('max_attendees'),
  isPublished: boolean('is_published').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const eventRsvps = pgTable('event_rsvps', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  alumniId: uuid('alumni_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('going'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  uniq: uniqueIndex('event_rsvps_unique').on(t.eventId, t.alumniId),
}));

// ---------------------------------------------------------------------
// 8. MENTORSHIP
// ---------------------------------------------------------------------
export const mentorshipProfiles = pgTable('mentorship_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  alumniId: uuid('alumni_id').notNull().unique().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  isMentor: boolean('is_mentor').notNull().default(false),
  isMentee: boolean('is_mentee').notNull().default(false),
  expertiseAreas: text('expertise_areas').array(),
  bio: text('bio'),
  availabilityHoursPerMonth: integer('availability_hours_per_month'),
  preferredCommunication: text('preferred_communication'),
  maxMentees: integer('max_mentees').default(3),
  currentMenteeCount: integer('current_mentee_count').notNull().default(0),
  isAcceptingMentees: boolean('is_accepting_mentees').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const mentorships = pgTable('mentorships', {
  id: uuid('id').primaryKey().defaultRandom(),
  mentorId: uuid('mentor_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  menteeId: uuid('mentee_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('pending'),
  goals: text('goals'),
  requestMessage: text('request_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  endedAt: timestamp('ended_at', { withTimezone: true }),
});

// ---------------------------------------------------------------------
// 9. POSTS / FORUM
// ---------------------------------------------------------------------
export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  authorId: uuid('author_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  imageUrl: text('image_url'),
  linkUrl: text('link_url'),
  category: text('category'),
  isPinned: boolean('is_pinned').notNull().default(false),
  likeCount: integer('like_count').notNull().default(0),
  commentCount: integer('comment_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const postComments = pgTable('post_comments', {
  id: uuid('id').primaryKey().defaultRandom(),
  postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  authorId: uuid('author_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  parentCommentId: uuid('parent_comment_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const postLikes = pgTable('post_likes', {
  postId: uuid('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  alumniId: uuid('alumni_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.postId, t.alumniId] }),
}));

// ---------------------------------------------------------------------
// 10. NOTIFICATIONS
// ---------------------------------------------------------------------
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientId: uuid('recipient_id').notNull().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  actorId: uuid('actor_id').references(() => alumniProfiles.id, { onDelete: 'set null' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  body: text('body'),
  link: text('link'),
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------
// 11. ADMIN
// ---------------------------------------------------------------------
export const verificationRequests = pgTable('verification_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  alumniId: uuid('alumni_id').notNull().unique().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  registrationNumber: text('registration_number'),
  graduationCertificateUrl: text('graduation_certificate_url'),
  idCardUrl: text('id_card_url'),
  status: text('status').notNull().default('pending'),
  reviewedBy: uuid('reviewed_by').references(() => alumniProfiles.id, { onDelete: 'set null' }),
  rejectionReason: text('rejection_reason'),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
});

export const adminUsers = pgTable('admin_users', {
  alumniId: uuid('alumni_id').primaryKey().references(() => alumniProfiles.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('moderator'),
  grantedAt: timestamp('granted_at', { withTimezone: true }).notNull().defaultNow(),
  grantedBy: uuid('granted_by').references(() => alumniProfiles.id, { onDelete: 'set null' }),
});

// =====================================================================
// TYPE EXPORTS — use these in your code
// =====================================================================
export type AlumniProfile = typeof alumniProfiles.$inferSelect;
export type NewAlumniProfile = typeof alumniProfiles.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type Event = typeof events.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
