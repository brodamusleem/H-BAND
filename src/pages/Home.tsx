import { ArrowRight, Clock3, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useVitals } from '../hooks/useVitals';
import { useReadings } from '../hooks/useReadings';
import { useSettingsStore } from '../lib/settings-store';
import type { MetricKey, VitalMetric } from '../types/vitals';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { SimulatorDrawer } from '../components/layout/SimulatorDrawer';
import { VitalCard } from '../components/vitals/VitalCard';
import { getVitalStatus } from '../lib/thresholds';

const metricOrder: MetricKey[] = ['glucose', 'heartRate', 'spo2', 'temperature'];

/** Presents the latest four readings, device state, and concise status context. */
export function Home() {
  const { data, loading, error } = useVitals();
  const { user } = useAuth();
  const { readings, isPersisted } = useReadings();
  const ranges = useSettingsStore((state) => state.ranges);
  const displayName = user?.email?.split('@')[0] ?? 'there';

  if (loading) return <HomeSkeleton />;
  if (error) return <section className="data-page"><Alert variant="destructive"><AlertTitle>Device unavailable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></section>;
  if (!data) return <EmptyHome />;

  const metrics: VitalMetric[] = metricOrder.map((metric) => data[metric]);
  const attentionCount = metrics.filter((vital) => getVitalStatus(vital.metric, vital.value, ranges[vital.metric]) !== 'normal').length;
  const updatedTime = new Date(Math.max(...metrics.map((vital) => new Date(vital.recordedAt).getTime()))).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return <div className="data-page home-page">
    <header className="page-heading home-heading"><div><p className="eyebrow">{new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</p><h1>Good to see you, {displayName}.</h1><p className="page-subtitle">A clear picture of how you’re doing today.</p></div><SimulatorDrawer /></header>
    {attentionCount > 0 && <Alert variant="warning" className="summary-alert"><HeartHandshake size={18} /><div><AlertTitle>{attentionCount} reading{attentionCount === 1 ? '' : 's'} to review</AlertTitle><AlertDescription>Take a moment to review the readings outside your preferred ranges.</AlertDescription></div><Link to="/alerts" className="alert-link" aria-label="Review alerts"><ArrowRight size={18} /></Link></Alert>}
    <section aria-labelledby="vitals-title"><div className="section-heading"><div><h2 id="vitals-title">Your vitals</h2><p>Latest readings from your H-Band</p></div><div className="updated-label"><Clock3 size={14} /> Updated {updatedTime}</div></div>
      <div className="vital-grid">{metrics.map((vital) => <VitalCard key={vital.metric} vital={vital} range={ranges[vital.metric]} />)}</div>
    </section>
    <section className="home-bottom-grid">
      <Card><CardHeader className="home-card-header"><CardTitle>Recent activity</CardTitle><Link to="/history" className="text-link">See history <ArrowRight size={14} /></Link></CardHeader><CardContent><div className="activity-summary"><span className="activity-summary-number">{readings.length}</span><span>recent samples available</span></div><p className="card-muted">{isPersisted ? 'Readings are being saved to your account.' : 'Recent readings stay on this device in demo mode.'}</p></CardContent></Card>
      <Card><CardHeader><CardTitle>Emergency contact</CardTitle></CardHeader><CardContent><p className="card-muted">Add someone to contact if you need help.</p><Button variant="secondary" asChild><Link to="/settings">Set up contact <ArrowRight size={15} /></Link></Button></CardContent></Card>
    </section>
  </div>;
}

/** Shows loading placeholders while the source connects. */
function HomeSkeleton() {
  return <div className="data-page"><div className="page-heading"><div><Skeleton className="skeleton-eyebrow" /><Skeleton className="skeleton-heading" /><Skeleton className="skeleton-copy" /></div></div><div className="vital-grid">{metricOrder.map((metric) => <Card key={metric} className="vital-card"><CardContent><Skeleton className="skeleton-chip" /><Skeleton className="skeleton-number" /><Skeleton className="skeleton-copy" /></CardContent></Card>)}</div></div>;
}

/** Presents a recoverable empty state when the selected device has no snapshot yet. */
function EmptyHome() {
  return <section className="empty-state"><div className="empty-state-icon"><HeartHandshake size={24} /></div><h1>No readings yet</h1><p>Connect your H-Band device to see your latest vital signs here.</p><Button asChild><Link to="/settings">Device settings</Link></Button></section>;
}
