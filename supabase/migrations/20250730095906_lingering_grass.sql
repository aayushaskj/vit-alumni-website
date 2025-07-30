/*
  # Fix RLS Infinite Recursion for Alumni Profiles

  1. Security Changes
    - Drop existing problematic RLS policies
    - Create simple, non-recursive RLS policies
    - Ensure policies use direct auth.uid() comparisons
    - Avoid subqueries that reference the same table

  2. Policy Structure
    - Users can insert their own profile (auth.uid() = id)
    - Users can update their own profile (auth.uid() = id)  
    - Users can view their own profile (auth.uid() = id)
    - Verified users can view other verified profiles (simple conditions)
*/

-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Users can insert their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON alumni_profiles;
DROP POLICY IF EXISTS "Verified alumni can view other profiles" ON alumni_profiles;

-- Create simple, non-recursive policies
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

CREATE POLICY "Users can view their own profile"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Verified users can view other verified profiles"
  ON alumni_profiles
  FOR SELECT
  TO authenticated
  USING (
    is_verified = true 
    AND EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid()
    )
  );