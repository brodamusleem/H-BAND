import { useEffect, useRef } from 'react';
import { useReadings } from '../../hooks/useReadings';

/** Saves the latest snapshot once per minute while the authenticated app shell is mounted. */
export function ReadingsSynchronizer() {
  const { saveCurrentReadings } = useReadings();
  const saveRef = useRef(saveCurrentReadings);
  saveRef.current = saveCurrentReadings;

  useEffect(() => {
    const timer = window.setInterval(() => { void saveRef.current().catch(() => undefined); }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return null;
}
