import { createClient } from '@supabase/supabase-js';

// Environment variable validation
const validateEnvironment = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl) {
    throw new Error(
      'Missing VITE_SUPABASE_URL environment variable. Please check your .env file.'
    );
  }

  if (!supabaseAnonKey) {
    throw new Error(
      'Missing VITE_SUPABASE_ANON_KEY environment variable. Please check your .env file.'
    );
  }

  // Validate URL format
  try {
    new URL(supabaseUrl);
  } catch {
    throw new Error(
      'Invalid VITE_SUPABASE_URL format. Please ensure it\'s a valid URL.'
    );
  }

  return { supabaseUrl, supabaseAnonKey };
};

// Create Supabase client factory
const createSupabaseClient = () => {
  const { supabaseUrl, supabaseAnonKey } = validateEnvironment();

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    db: {
      schema: 'public'
    },
    realtime: {
      params: {
        eventsPerSecond: 2
      }
    },
    global: {
      headers: {
        'X-Client-Info': 'vit-alumni-app@1.0.0',
      },
    },
    // Add timeout configuration
    fetch: (url, options = {}) => {
      return fetch(url, {
        ...options,
        signal: AbortSignal.timeout(10000) // 10 second timeout
      });
    },
  });
};

// Export singleton instance
export const supabase = createSupabaseClient();

// Database types
export interface AlumniProfile {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  country_code: string;
  campus: string;
  batch_year: number;
  degree: string;
  department: string;
  current_company: string;
  current_position: string;
  location: string;
  bio: string;
  linkedin_url: string;
  profile_image_url: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

// Health check function
export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase.from('alumni_profiles').select('count').limit(1);
    return !error;
  } catch {
    return false;
  }
};