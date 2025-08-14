/*
  # Create Mentorship Subscriptions Table

  1. New Tables
    - `mentorship_subscriptions`
      - `id` (uuid, primary key)
      - `email` (text, unique, required)
      - `full_name` (text, optional)
      - `current_status` (text, enum: student, alumni, professional)
      - `interest_type` (text, enum: mentor, mentee, both)
      - `message` (text, optional)
      - `subscribed_at` (timestamp)
      - `is_notified` (boolean, default false)

  2. Security
    - Enable RLS on `mentorship_subscriptions` table
    - Allow public inserts for subscription signup
    - Restrict updates/deletes to authenticated users only

  3. Indexes
    - Index on email for quick lookups
    - Index on subscribed_at for chronological queries
*/

-- Create mentorship_subscriptions table
CREATE TABLE IF NOT EXISTS mentorship_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text,
  current_status text CHECK (current_status IN ('student', 'alumni', 'professional')),
  interest_type text CHECK (interest_type IN ('mentor', 'mentee', 'both')) DEFAULT 'mentee',
  message text,
  subscribed_at timestamptz DEFAULT now(),
  is_notified boolean DEFAULT false
);

-- Enable RLS
ALTER TABLE mentorship_subscriptions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to subscribe (insert)
CREATE POLICY "Anyone can subscribe for mentorship updates"
  ON mentorship_subscriptions
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Only authenticated users can view subscriptions (for admin purposes)
CREATE POLICY "Authenticated users can view subscriptions"
  ON mentorship_subscriptions
  FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated users can update notification status
CREATE POLICY "Authenticated users can update notification status"
  ON mentorship_subscriptions
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mentorship_subscriptions_email ON mentorship_subscriptions(email);
CREATE INDEX IF NOT EXISTS idx_mentorship_subscriptions_subscribed_at ON mentorship_subscriptions(subscribed_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentorship_subscriptions_interest_type ON mentorship_subscriptions(interest_type);
CREATE INDEX IF NOT EXISTS idx_mentorship_subscriptions_is_notified ON mentorship_subscriptions(is_notified);