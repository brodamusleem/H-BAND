import { Check, LogOut, Moon, Settings as SettingsIcon, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSettingsStore } from '../lib/settings-store';
import type { MetricKey } from '../types/vitals';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ContactForm } from '../components/sos/ContactForm';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import { toast } from 'sonner';

const metricLabels: Record<MetricKey, { name: string; unit: string; precision: number }> = {
  glucose: { name: 'Glucose', unit: 'mg/dL', precision: 0 },
  heartRate: { name: 'Heart rate', unit: 'BPM', precision: 0 },
  spo2: { name: 'Blood oxygen', unit: '%', precision: 0 },
  temperature: { name: 'Body temperature', unit: '°C', precision: 1 },
};

/** Provides editable ranges, emergency-contact details, color theme, and account settings. */
export function Settings() {
  const auth = useAuth();
  const ranges = useSettingsStore((state) => state.ranges);
  const updateRange = useSettingsStore((state) => state.updateRange);
  const emergencyContact = useSettingsStore((state) => state.emergencyContact);
  const darkMode = useSettingsStore((state) => state.darkMode);
  const setDarkMode = useSettingsStore((state) => state.setDarkMode);
  const [accountError, setAccountError] = useState<string | null>(null);

  /** Updates one validated numeric boundary and preserves the other range setting. */
  function changeBoundary(metric: MetricKey, boundary: 'low' | 'high', rawValue: string): void {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const precision = metricLabels[metric].precision;
    const rounded = Number(parsed.toFixed(precision));
    const next = { ...ranges[metric], [boundary]: rounded };
    if (next.high !== null && next.low >= next.high) return;
    updateRange(metric, next);
  }

  /** Saves the user's theme choice in Zustand and applies it to the document root. */
  function changeTheme(enabled: boolean): void {
    setDarkMode(enabled);
    document.documentElement.classList.toggle('dark', enabled);
  }

  /** Signs out of Supabase and keeps the user on the settings page. */
  async function signOut(): Promise<void> {
    const error = await auth.signOut();
    if (error) { setAccountError(error); return; }
    toast.success('Signed out');
  }

  return <div className="data-page">
    <header className="page-heading"><div><p className="eyebrow">PERSONALIZE</p><h1>Settings</h1><p className="page-subtitle">Make H-Band work for you.</p></div></header>
    <section className="settings-section"><div className="settings-section-heading"><span className="settings-section-icon"><SettingsIcon size={17} /></span><div><h2>Personal ranges</h2><p>Customize the ranges used for status labels.</p></div></div>
      <div className="settings-range-grid">{Object.entries(metricLabels).map(([key, detail]) => {
        const metric = key as MetricKey;
        const range = ranges[metric];
        return <Card key={metric} className="range-card"><CardHeader><CardTitle>{detail.name}</CardTitle><CardDescription>Normal range · {detail.unit}</CardDescription></CardHeader><CardContent><div className="range-input-row"><label><span>Minimum</span><Input type="number" step={detail.precision === 1 ? '0.1' : '1'} value={range.low} onChange={(event) => changeBoundary(metric, 'low', event.currentTarget.value)} aria-label={`${detail.name} normal minimum`} /></label>{range.high !== null && <label><span>Maximum</span><Input type="number" step={detail.precision === 1 ? '0.1' : '1'} value={range.high} onChange={(event) => changeBoundary(metric, 'high', event.currentTarget.value)} aria-label={`${detail.name} normal maximum`} /></label>}</div></CardContent></Card>;
      })}</div>
      <Alert className="medical-note"><ShieldCheck size={16} /><AlertDescription>These are personal preferences, not medical advice. Use ranges recommended by your healthcare professional.</AlertDescription></Alert>
    </section>
    <section className="settings-section"><div className="settings-section-heading"><span className="settings-section-icon"><ShieldCheck size={17} /></span><div><h2>Emergency contact</h2><p>Who should receive an SOS if you need help?</p></div></div><Card><CardContent><ContactForm /></CardContent></Card></section>
    <Card className="theme-setting"><CardContent><span className="settings-section-icon"><Moon size={17} /></span><div><strong>Dark appearance</strong><span>Use a darker screen theme.</span></div><Switch checked={darkMode} onCheckedChange={changeTheme} aria-label="Enable dark appearance" /></CardContent></Card>
    <section className="settings-section account-section"><div className="settings-section-heading"><span className="settings-section-icon"><ShieldCheck size={17} /></span><div><h2>Account</h2><p>{auth.user?.email ?? (auth.configured ? 'No account is signed in.' : 'Supabase is not configured yet.')}</p></div></div>{accountError && <Alert variant="destructive"><AlertTitle>Sign out failed</AlertTitle><AlertDescription>{accountError}</AlertDescription></Alert>}{auth.user && <Button variant="outline" onClick={() => void signOut()}><LogOut size={16} /> Sign out</Button>}{!auth.user && <Button variant="outline" asChild><a href="/login"><Check size={15} /> Sign in or register</a></Button>}</section>
    <p className="settings-contact-summary">{emergencyContact.name ? `Emergency contact: ${emergencyContact.name}` : 'No emergency contact saved yet.'}</p>
  </div>;
}
