/*
  # Create Alumni Profiles Schema

  1. New Tables
    - `alumni_profiles`
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text, required)
      - `email` (text, unique, required)
      - `phone_number` (text, required)
      - `country_code` (text, required)
      - `campus` (text, required)
      - `batch_year` (integer)
      - `degree` (text)
      - `department` (text)
      - `current_company` (text)
      - `current_position` (text)
      - `location` (text)
      - `bio` (text)
      - `linkedin_url` (text)
      - `profile_image_url` (text)
      - `is_verified` (boolean, default false)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `alumni_profiles` table
    - Add policies for authenticated users to manage their own profiles
    - Add policy for verified alumni to view other profiles
*/

-- Create alumni_profiles table
CREATE TABLE IF NOT EXISTS alumni_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone_number text NOT NULL,
  country_code text NOT NULL DEFAULT '+91',
  campus text NOT NULL CHECK (campus IN ('Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius')),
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

-- Enable Row Level Security
ALTER TABLE alumni_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own profile"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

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

-- Policy for verified alumni to view other profiles
CREATE POLICY "Verified alumni can view other profiles"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM alumni_profiles
      WHERE id = auth.uid() AND is_verified = true
    )
  );

-- Create function to handle updated_at timestamp
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON alumni_profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_email ON alumni_profiles(email);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_campus ON alumni_profiles(campus);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_batch_year ON alumni_profiles(batch_year);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_verified ON alumni_profiles(is_verified);