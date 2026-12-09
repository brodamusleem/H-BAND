import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useVitals } from './useVitals';
import { useSettingsStore } from '../lib/settings-store';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type SosPhase = 'idle' | 'countdown' | 'sending' | 'sent' | 'complete' | 'error';
let handledFallEvent: string | null = null;

interface SosState {
  phase: SosPhase;
  secondsLeft: number;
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
  const simulated = !isSupabaseConfigured || lastEvent?.simulated === true;

  const sendNow = useCallback(async (): Promise<void> => {
    if (!contact.name.trim() || !contact.phone.trim()) {
      setPhase('error');
      toast.error('SOS could not be sent', { description: 'Add an emergency contact in Settings before sending an SOS.' });
      return;
    }
    setPhase('sending');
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
      try {
        const { data, error: sendError } = await supabase.functions.invoke<{ contacts_notified: number }>('send-sos', { body: { contact, location, source: 'fall-detection' } });
        if (!sendError) {
          if (!data || data.contacts_notified < 1) {
            setPhase('error');
            toast.error('SOS delivery not confirmed', { description: 'The notification provider did not confirm delivery to an emergency contact.' });
            return;
          }
          setPhase('sent');
          setSecondsLeft(0);
          return;
        }
        setPhase('error');
        toast.error('SOS could not be sent', { description: sendError.message });
        return;
      } catch (sendError: unknown) {
        const message = sendError instanceof Error ? sendError.message : 'The SOS service could not be reached.';
        setPhase('error');
        toast.error('SOS could not be sent', { description: message });
        return;
      }
    }
    setPhase('complete');
    setSecondsLeft(0);
  }, [contact, simulated]);

  /** Starts a fresh thirty-second response window following a detected fall. */
  const beginCountdown = useCallback((): void => {
    setSecondsLeft(30);
    setPhase('countdown');
  }, []);

  /** Cancels the pending SOS when the user confirms they are safe. */
  const cancelCountdown = useCallback((): void => {
    setPhase('idle');
    setSecondsLeft(30);
  }, []);

  useEffect(() => {
    if (!lastEvent || lastEvent.type !== 'fall-detected' || handledFallEvent === lastEvent.recordedAt) return;
    handledFallEvent = lastEvent.recordedAt;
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

  return { phase, secondsLeft, simulated, beginCountdown, cancelCountdown, sendNow };
}
