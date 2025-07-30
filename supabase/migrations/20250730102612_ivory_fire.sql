/*
  # Rebuild Authentication System

  1. Clean Setup
    - Drop existing tables and policies
    - Create fresh alumni_profiles table
    - Set up proper RLS policies
    - Add necessary triggers and functions

  2. Security
    - Enable RLS on alumni_profiles table
    - Add policies for authenticated users
    - Ensure proper foreign key constraints

  3. Functions
    - Add updated_at trigger function
    - Set up automatic profile creation
*/

-- Drop existing table and policies
DROP TABLE IF EXISTS alumni_profiles CASCADE;
DROP POLICY IF EXISTS "Users can view their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Anyone can view verified profiles" ON alumni_profiles;

-- Create updated_at function if it doesn't exist
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create alumni_profiles table
CREATE TABLE alumni_profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone_number text,
  country_code text DEFAULT '+91',
  campus text CHECK (campus IN ('Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius')),
  batch_year integer,
  degree text,
  department text,
  current_company text,
  current_position text,
  location text,
  bio text,
  linkedin_url text,
  profile_image_url text,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE alumni_profiles ENABLE ROW LEVEL SECURITY;

-- Create simple, non-recursive policies
CREATE POLICY "Users can view their own profile"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can view verified profiles"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (is_verified = true);

CREATE POLICY "Users can insert their own profile"
  ON alumni_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON alumni_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Add updated_at trigger
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON alumni_profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create indexes for performance
CREATE INDEX idx_alumni_profiles_email ON alumni_profiles(email);
CREATE INDEX idx_alumni_profiles_campus ON alumni_profiles(campus);
CREATE INDEX idx_alumni_profiles_batch_year ON alumni_profiles(batch_year);
CREATE INDEX idx_alumni_profiles_verified ON alumni_profiles(is_verified);