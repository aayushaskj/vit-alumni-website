/*
  # Create emails table for EmailForm component

  1. New Tables
    - `emails`
      - `id` (uuid, primary key)
      - `email` (text, required)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `emails` table
    - Allow public inserts for email collection
    - Restrict other operations to authenticated users

  3. Indexes
    - Index on email for quick lookups
    - Index on created_at for chronological queries
*/

-- Create emails table
CREATE TABLE IF NOT EXISTS emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert emails (for newsletter signup, etc.)
CREATE POLICY "Anyone can insert emails"
  ON emails
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Only authenticated users can view emails (for admin purposes)
CREATE POLICY "Authenticated users can view emails"
  ON emails
  FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_emails_email ON emails(email);
CREATE INDEX IF NOT EXISTS idx_emails_created_at ON emails(created_at DESC);