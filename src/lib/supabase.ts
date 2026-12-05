import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Indicates whether public Supabase environment settings are available in this build. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Creates the Supabase client only when its public environment configuration exists. */
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;
