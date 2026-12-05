import { CircleAlert, ShieldCheck, Siren } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSos } from '../hooks/useSos';
import { useVitals } from '../hooks/useVitals';
import { useSettingsStore } from '../lib/settings-store';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ContactForm } from '../components/sos/ContactForm';
import { FallCountdown } from '../components/sos/FallCountdown';
import { SosSentScreen } from '../components/sos/SosSentScreen';

/** Presents the emergency action, detected-fall countdown, and current contact setup. */
export function Sos() {
  const sos = useSos();
  const { canSimulateFall, simulateFall } = useVitals();
  const contact = useSettingsStore((state) => state.emergencyContact);
  const navigate = useNavigate();

  if (sos.phase === 'countdown') return <div className="data-page sos-page"><FallCountdown secondsLeft={sos.secondsLeft} onSafe={sos.cancelCountdown} onSendNow={() => void sos.sendNow()} simulated={sos.simulated} /></div>;
  if (sos.phase === 'sent') return <div className="data-page sos-page"><SosSentScreen simulated={sos.simulated} contactName={contact.name} onDone={() => { sos.cancelCountdown(); navigate('/'); }} /></div>;

  return <div className="data-page sos-page">
    <header className="page-heading"><div><p className="eyebrow">EMERGENCY SUPPORT</p><h1>Safety support</h1><p className="page-subtitle">Manage your emergency contact and fall response.</p></div></header>
    <Card className="sos-ready-card"><CardContent><span className="sos-ready-icon"><ShieldCheck size={22} /></span><h2>You're in control</h2><p>When a fall is detected, H-Band starts a 30-second check-in. If you don’t respond, it can share your location with your saved contact.</p>{sos.phase === 'error' && <Alert variant="destructive"><CircleAlert size={16} /><div><AlertTitle>SOS not sent</AlertTitle><AlertDescription>{sos.error}</AlertDescription></div></Alert>}<div className="sos-ready-actions"><Button variant="destructive" size="lg" onClick={() => void sos.sendNow()}><Siren size={18} /> Send SOS now</Button>{canSimulateFall && <Button variant="outline" onClick={simulateFall}><CircleAlert size={16} /> Test fall countdown</Button>}</div>{sos.simulated && <p className="simulator-disclaimer">Demo mode is active. Test actions never contact emergency services.</p>}</CardContent></Card>
    <section className="settings-section sos-contact-section"><div className="settings-section-heading"><span className="settings-section-icon"><ShieldCheck size={17} /></span><div><h2>Emergency contact</h2><p>Stored on this device and included with an SOS request.</p></div></div><Card><CardContent><ContactForm /></CardContent></Card></section>
  </div>;
}
