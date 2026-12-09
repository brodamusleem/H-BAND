import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Indicates whether public Supabase environment settings are available in this build. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Creates the Supabase client only when its public environment configuration exists. */
export const supabase = isSupabaseConfigured ? createClient<Database>(supabaseUrl, supabaseAnonKey) : null;
