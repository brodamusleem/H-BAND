import { CheckCircle2, MapPin, Siren } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

/** Confirms the SOS outcome and explains whether the flow was simulated or dispatched. */
export function SosSentScreen({ simulated, contactName, onDone }: { simulated: boolean; contactName: string; onDone: () => void }) {
  return <Card className="sos-sent-card"><CardContent className="sos-sent-content"><span className="sos-sent-icon"><CheckCircle2 size={30} /></span><p className="eyebrow">{simulated ? 'SIMULATION COMPLETE' : 'SOS SENT'}</p><h1>{simulated ? 'Safety flow complete.' : 'Help is on the way.'}</h1><p className="sos-copy">{simulated ? 'This was a local demo. No emergency contact was notified.' : `Your emergency contact${contactName ? `, ${contactName},` : ''} has been notified.`}</p><div className="sos-location-note"><MapPin size={16} /><span>Location is shared only when available and permitted.</span></div><Button variant="secondary" onClick={onDone}><Siren size={16} /> Return to safety screen</Button></CardContent></Card>;
}
