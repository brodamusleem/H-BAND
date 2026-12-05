import { Check, CircleAlert, Siren } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

/** Gives the wearer thirty seconds to cancel the alert after a fall is detected. */
export function FallCountdown({ secondsLeft, onSafe, onSendNow, simulated }: { secondsLeft: number; onSafe: () => void; onSendNow: () => void; simulated: boolean }) {
  const progress = Math.max(0, Math.min(100, (secondsLeft / 30) * 100));
  return <Card className="sos-countdown-card"><CardContent className="sos-countdown-content">
    <div className="sos-warning-icon"><CircleAlert size={24} /></div>
    <p className="eyebrow">FALL DETECTED</p><h1>Are you okay?</h1>
    <p className="sos-copy">{simulated ? 'This is a simulator event.' : 'We’ll contact your emergency contact unless you respond.'}</p>
    <div className="countdown-ring" style={{ '--countdown-progress': `${progress}%` } as CSSProperties}><strong>{secondsLeft}</strong><span>seconds</span></div>
    <div className="sos-countdown-actions"><Button size="lg" onClick={onSafe}><Check size={17} /> I’m okay</Button><Button variant="destructive" onClick={onSendNow}><Siren size={17} /> Send SOS now</Button></div>
    <span className="sos-contact-note">Emergency contact will receive your location when available.</span>
  </CardContent></Card>;
}
