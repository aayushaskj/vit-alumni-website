-- =====================================================================
-- VIT Alumni Network — Neon Postgres Schema
-- =====================================================================
-- Designed for 2,000+ alumni at launch, scaling to 50k+
-- Auth handled by Clerk (clerk_user_id is the foreign key from Clerk)
-- =====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================================
-- 1. ALUMNI PROFILES
-- =====================================================================
-- Core profile of every registered alumnus.
-- `clerk_user_id` links to Clerk's user ID (the auth source of truth).
CREATE TABLE alumni_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id TEXT UNIQUE NOT NULL,             -- from Clerk
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  country_code TEXT DEFAULT '+91',

  -- VIT-specific
  campus TEXT NOT NULL DEFAULT 'Vellore',         -- Vellore | Chennai | Bhopal | AP | Bangalore | Mauritius
  batch_year INT,                                  -- e.g. 2018 (year of graduation)
  department TEXT,                                 -- e.g. "Computer Science and Engineering"
  degree TEXT,                                     -- e.g. "B.Tech" | "M.Tech" | "MBA"
  registration_number TEXT,                        -- VIT roll/reg number for verification

  -- Career
  current_company TEXT,
  current_position TEXT,
  industry TEXT,                                   -- Tech, Finance, Healthcare, etc.
  years_of_experience INT,

  -- Location
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  latitude DOUBLE PRECISION,                       -- for the map
  longitude DOUBLE PRECISION,

  -- Bio + media
  bio TEXT,
  profile_image_url TEXT,
  cover_image_url TEXT,
  resume_url TEXT,

  -- Social
  linkedin_url TEXT,
  github_url TEXT,
  twitter_url TEXT,
  personal_website TEXT,

  -- Status flags
  is_verified BOOLEAN NOT NULL DEFAULT false,      -- alumni status verified by admin
  is_open_to_mentor BOOLEAN NOT NULL DEFAULT false,
  is_open_to_referrals BOOLEAN NOT NULL DEFAULT false,
  is_seeking_mentor BOOLEAN NOT NULL DEFAULT false,
  is_seeking_jobs BOOLEAN NOT NULL DEFAULT false,
  is_profile_public BOOLEAN NOT NULL DEFAULT true, -- show in directory
  profile_completion_pct INT NOT NULL DEFAULT 0,   -- 0-100 for nudging

  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ
);

CREATE INDEX idx_alumni_clerk ON alumni_profiles(clerk_user_id);
CREATE INDEX idx_alumni_verified ON alumni_profiles(is_verified) WHERE is_verified = true;
CREATE INDEX idx_alumni_batch ON alumni_profiles(batch_year);
CREATE INDEX idx_alumni_city ON alumni_profiles(city);
CREATE INDEX idx_alumni_company ON alumni_profiles(current_company);
CREATE INDEX idx_alumni_search ON alumni_profiles USING GIN (
  to_tsvector('english', coalesce(full_name,'') || ' ' || coalesce(current_company,'') || ' ' || coalesce(current_position,'') || ' ' || coalesce(department,''))
);

-- =====================================================================
-- 2. SKILLS (many-to-many)
-- =====================================================================
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,                       -- "React", "Product Management"
  category TEXT,                                    -- "Engineering", "Design", "Business"
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alumni_skills (
  alumni_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  PRIMARY KEY (alumni_id, skill_id)
);

-- =====================================================================
-- 3. WORK EXPERIENCE & EDUCATION
-- =====================================================================
CREATE TABLE work_experience (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alumni_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  location TEXT,
  start_date DATE,
  end_date DATE,                                    -- NULL = current
  description TEXT,
  is_current BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_work_alumni ON work_experience(alumni_id);

CREATE TABLE education (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alumni_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,                        -- could be VIT or another school
  degree TEXT NOT NULL,
  field_of_study TEXT,
  start_year INT,
  end_year INT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_edu_alumni ON education(alumni_id);

-- =====================================================================
-- 4. CONNECTIONS (alumni-to-alumni)
-- =====================================================================
-- Like LinkedIn connections. Used to gate certain interactions.
CREATE TABLE connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',          -- pending | accepted | rejected | blocked
  message TEXT,                                     -- optional intro message
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  CONSTRAINT no_self_connection CHECK (requester_id != recipient_id),
  CONSTRAINT unique_connection UNIQUE (requester_id, recipient_id)
);

CREATE INDEX idx_conn_requester ON connections(requester_id);
CREATE INDEX idx_conn_recipient ON connections(recipient_id);
CREATE INDEX idx_conn_status ON connections(status);

-- =====================================================================
-- 5. MESSAGING
-- =====================================================================
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_1_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  participant_2_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT participant_order CHECK (participant_1_id < participant_2_id),
  CONSTRAINT unique_conversation UNIQUE (participant_1_id, participant_2_id)
);

CREATE INDEX idx_conv_p1 ON conversations(participant_1_id);
CREATE INDEX idx_conv_p2 ON conversations(participant_2_id);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_msg_conv ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_msg_sender ON messages(sender_id);
CREATE INDEX idx_msg_unread ON messages(conversation_id, is_read) WHERE is_read = false;

-- =====================================================================
-- 6. JOBS & REFERRALS
-- =====================================================================
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  posted_by UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  company_logo_url TEXT,
  location TEXT,
  is_remote BOOLEAN NOT NULL DEFAULT false,
  job_type TEXT NOT NULL,                          -- full-time | part-time | contract | internship
  experience_min INT,
  experience_max INT,
  salary_min INT,
  salary_max INT,
  salary_currency TEXT DEFAULT 'INR',
  description TEXT NOT NULL,
  required_skills TEXT[],
  apply_url TEXT,                                   -- external apply link
  accepts_referrals BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_jobs_active ON jobs(is_active, created_at DESC) WHERE is_active = true;
CREATE INDEX idx_jobs_company ON jobs(company);
CREATE INDEX idx_jobs_poster ON jobs(posted_by);

CREATE TABLE referral_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  requester_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  referrer_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  position_title TEXT,
  message TEXT NOT NULL,
  resume_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',          -- pending | accepted | declined | submitted
  response_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ
);

CREATE INDEX idx_referral_requester ON referral_requests(requester_id);
CREATE INDEX idx_referral_referrer ON referral_requests(referrer_id);

-- =====================================================================
-- 7. EVENTS & RSVPs
-- =====================================================================
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organizer_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  event_type TEXT NOT NULL,                        -- meetup | reunion | webinar | workshop
  city TEXT,
  venue TEXT,
  is_virtual BOOLEAN NOT NULL DEFAULT false,
  meeting_url TEXT,                                 -- for virtual events
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  max_attendees INT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_upcoming ON events(starts_at) WHERE is_published = true;
CREATE INDEX idx_events_city ON events(city);

CREATE TABLE event_rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  alumni_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'going',            -- going | maybe | not_going
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_rsvp UNIQUE (event_id, alumni_id)
);

CREATE INDEX idx_rsvp_event ON event_rsvps(event_id);
CREATE INDEX idx_rsvp_alumni ON event_rsvps(alumni_id);

-- =====================================================================
-- 8. MENTORSHIP
-- =====================================================================
CREATE TABLE mentorship_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alumni_id UUID UNIQUE NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  is_mentor BOOLEAN NOT NULL DEFAULT false,
  is_mentee BOOLEAN NOT NULL DEFAULT false,
  expertise_areas TEXT[],                           -- e.g. ["Career Switch", "MBA Prep", "Startups"]
  bio TEXT,
  availability_hours_per_month INT,
  preferred_communication TEXT,                     -- chat | call | video
  max_mentees INT DEFAULT 3,
  current_mentee_count INT NOT NULL DEFAULT 0,
  is_accepting_mentees BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mentorships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mentor_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  mentee_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',          -- pending | active | completed | declined
  goals TEXT,
  request_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  CONSTRAINT no_self_mentor CHECK (mentor_id != mentee_id)
);

CREATE INDEX idx_mentorship_mentor ON mentorships(mentor_id);
CREATE INDEX idx_mentorship_mentee ON mentorships(mentee_id);

-- =====================================================================
-- 9. POSTS / FORUM (a feed for the community)
-- =====================================================================
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  image_url TEXT,
  link_url TEXT,
  category TEXT,                                    -- general | career | tech | meetup | ama
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  like_count INT NOT NULL DEFAULT 0,
  comment_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_recent ON posts(created_at DESC);
CREATE INDEX idx_posts_author ON posts(author_id);

CREATE TABLE post_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES post_comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON post_comments(post_id, created_at);

CREATE TABLE post_likes (
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  alumni_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, alumni_id)
);

-- =====================================================================
-- 10. NOTIFICATIONS
-- =====================================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES alumni_profiles(id) ON DELETE SET NULL,
  type TEXT NOT NULL,                               -- message | connection | referral | event | mentorship | post_like | comment
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,                                        -- where to send the user when clicked
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_recipient ON notifications(recipient_id, created_at DESC);
CREATE INDEX idx_notif_unread ON notifications(recipient_id) WHERE is_read = false;

-- =====================================================================
-- 11. ADMIN — verification queue, audit log
-- =====================================================================
CREATE TABLE verification_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alumni_id UUID UNIQUE NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  registration_number TEXT,
  graduation_certificate_url TEXT,
  id_card_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',          -- pending | approved | rejected
  reviewed_by UUID REFERENCES alumni_profiles(id) ON DELETE SET NULL,
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_verif_status ON verification_requests(status, submitted_at);

CREATE TABLE admin_users (
  alumni_id UUID PRIMARY KEY REFERENCES alumni_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'moderator',          -- super_admin | admin | moderator
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  granted_by UUID REFERENCES alumni_profiles(id) ON DELETE SET NULL
);

-- =====================================================================
-- 12. UPDATED_AT TRIGGER (reusable)
-- =====================================================================
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_alumni BEFORE UPDATE ON alumni_profiles FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_jobs BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_events BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_mentorship_profiles BEFORE UPDATE ON mentorship_profiles FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
CREATE TRIGGER set_updated_at_posts BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
