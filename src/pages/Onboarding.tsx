import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ContactForm } from '../components/sos/ContactForm';

/** Guides a new user through optional emergency-contact setup after account creation. */
export function Onboarding() {
  const navigate = useNavigate();
  return <main className="onboarding-page"><Card className="onboarding-card"><CardHeader><span className="auth-icon"><ShieldCheck size={21} /></span><p className="eyebrow">A SAFER START</p><CardTitle>Set up your safety contact</CardTitle><CardDescription>Add someone you trust. This step is optional and can be changed later in Settings.</CardDescription></CardHeader><CardContent className="onboarding-content"><ContactForm /><Button variant="ghost" onClick={() => navigate('/')}><span>Skip for now</span><ArrowRight size={15} /></Button></CardContent></Card><Link to="/" className="onboarding-back">Return to dashboard</Link></main>;
}
