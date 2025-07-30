/*
  # Setup Authentication and Alumni Profiles

  1. New Tables
    - Ensure `alumni_profiles` table exists with proper structure
    - Add proper foreign key relationship to auth.users
    - Setup RLS policies for secure access

  2. Security
    - Enable RLS on `alumni_profiles` table
    - Add policies for authenticated users to manage their profiles
    - Allow users to view verified profiles

  3. Functions
    - Add trigger to handle profile updates
*/

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create alumni_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.alumni_profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_email ON public.alumni_profiles(email);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_campus ON public.alumni_profiles(campus);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_batch_year ON public.alumni_profiles(batch_year);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_verified ON public.alumni_profiles(is_verified);

-- Enable RLS
ALTER TABLE public.alumni_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.alumni_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.alumni_profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.alumni_profiles;
DROP POLICY IF EXISTS "Verified users can view other verified profiles" ON public.alumni_profiles;

-- Create simple, non-recursive RLS policies
CREATE POLICY "Users can insert their own profile"
  ON public.alumni_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.alumni_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view their own profile"
  ON public.alumni_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Anyone can view verified profiles"
  ON public.alumni_profiles
  FOR SELECT
  TO authenticated
  USING (is_verified = true);

-- Create function to handle updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS set_updated_at ON public.alumni_profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.alumni_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();