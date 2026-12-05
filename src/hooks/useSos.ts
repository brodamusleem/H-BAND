import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useVitals } from './useVitals';
import { useSettingsStore } from '../lib/settings-store';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type SosPhase = 'idle' | 'countdown' | 'sending' | 'sent' | 'error';

interface SosState {
  phase: SosPhase;
  secondsLeft: number;
  error: string | null;
  simulated: boolean;
  beginCountdown: () => void;
  cancelCountdown: () => void;
  sendNow: () => Promise<void>;
}

/** Coordinates fall countdown state, user cancellation, location capture, and SOS dispatch. */
export function useSos(): SosState {
  const { lastEvent } = useVitals();
  const contact = useSettingsStore((state) => state.emergencyContact);
  const [phase, setPhase] = useState<SosPhase>('idle');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const handledEvent = useRef<string | null>(null);
  const simulated = !isSupabaseConfigured || lastEvent?.simulated === true;

  const sendNow = useCallback(async (): Promise<void> => {
    if (!contact.name.trim() || !contact.phone.trim()) {
      setPhase('error');
      setError('Add an emergency contact in Settings before sending an SOS.');
      return;
    }
    setPhase('sending');
    setError(null);
    let location: { latitude: number; longitude: number } | null = null;
    if ('geolocation' in navigator) {
      try {
        location = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(
          (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
          (positionError) => reject(positionError), { enableHighAccuracy: true, timeout: 7000, maximumAge: 30_000 },
        ));
      } catch {
        location = null;
      }
    }
    if (supabase && isSupabaseConfigured && !simulated) {
      const { error: sendError } = await supabase.functions.invoke('send-sos', { body: { contact, location, source: 'fall-detection' } });
      if (sendError) {
        setPhase('error');
        setError(sendError.message);
        toast.error('SOS could not be sent', { description: sendError.message });
        return;
      }
    }
    setPhase('sent');
    setSecondsLeft(0);
  }, [contact, simulated]);

  /** Starts a fresh thirty-second response window following a detected fall. */
  const beginCountdown = useCallback((): void => {
    setSecondsLeft(30);
    setError(null);
    setPhase('countdown');
  }, []);

  /** Cancels the pending SOS when the user confirms they are safe. */
  const cancelCountdown = useCallback((): void => {
    setPhase('idle');
    setSecondsLeft(30);
    setError(null);
  }, []);

  useEffect(() => {
    if (!lastEvent || lastEvent.type !== 'fall-detected' || handledEvent.current === lastEvent.recordedAt) return;
    handledEvent.current = lastEvent.recordedAt;
    beginCountdown();
  }, [lastEvent, beginCountdown]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    const timer = window.setInterval(() => setSecondsLeft((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'countdown' && secondsLeft === 0) void sendNow();
  }, [phase, secondsLeft, sendNow]);

  return { phase, secondsLeft, error, simulated, beginCountdown, cancelCountdown, sendNow };
}
