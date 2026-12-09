import { useEffect, useState } from 'react';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthResult {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<string | null>;
}

/** Tracks Supabase session state and exposes typed authentication actions to auth screens. */
export function useAuth(): AuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    }).catch(() => setLoading(false));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session: Session | null) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  /** Signs in the current user and returns a readable error instead of throwing into the view. */
  async function signIn(email: string, password: string): Promise<string | null> {
    if (!supabase) return 'Add your Supabase URL and anon key to .env.local to enable sign in.';
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return readableAuthError(error);
    } catch (authError: unknown) { return getErrorMessage(authError); }
  }

  /** Creates a Supabase account and returns any authentication error to the page. */
  async function signUp(email: string, password: string): Promise<string | null> {
    if (!supabase) return 'Add your Supabase URL and anon key to .env.local to enable registration.';
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      return readableAuthError(error);
    } catch (authError: unknown) { return getErrorMessage(authError); }
  }

  /** Signs out the active Supabase user. */
  async function signOut(): Promise<string | null> {
    if (!supabase) return null;
    try {
      const { error } = await supabase.auth.signOut();
      return readableAuthError(error);
    } catch (authError: unknown) { return getErrorMessage(authError); }
  }

  return { user, loading, configured: isSupabaseConfigured, signIn, signUp, signOut };
}

/** Converts an optional Supabase auth error into the string consumed by auth forms. */
function readableAuthError(error: AuthError | null): string | null {
  return error?.message ?? null;
}

/** Converts an unexpected auth request failure into a safe user-facing message. */
function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The authentication request could not be completed.';
}
