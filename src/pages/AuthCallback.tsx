import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';

/** Completes the email confirmation return flow and sends confirmed users to Settings. */
export function AuthCallback() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (loading || handled.current) return;
    handled.current = true;
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const confirmationError = query.get('error_description') ?? hash.get('error_description');
    if (confirmationError) {
      toast.error('Email confirmation failed', { description: confirmationError });
      navigate('/login', { replace: true });
      return;
    }
    if (user) {
      toast.success('Email confirmed', { description: 'You can configure your account in Settings.' });
      navigate('/settings', { replace: true });
      return;
    }
    toast.info('Email confirmed', { description: 'Sign in to continue to Settings.' });
    navigate('/login', { replace: true });
  }, [loading, navigate, user]);

  return <main className="auth-page"><p role="status">Confirming your email…</p></main>;
}
