import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface AlumniProfile {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  country_code: string;
  campus: 'Vellore' | 'Chennai' | 'Bhopal' | 'AP' | 'Bangalore' | 'Mauritius';
  batch_year?: number;
  degree?: string;
  department?: string;
  current_company?: string;
  current_position?: string;
  location?: string;
  bio?: string;
  linkedin_url?: string;
  profile_image_url?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  profile?: AlumniProfile;
}