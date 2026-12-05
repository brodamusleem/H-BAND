import { BellRing, CheckCircle2, CircleAlert, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useVitals } from '../hooks/useVitals';
import { useSettingsStore } from '../lib/settings-store';
import type { MetricKey, VitalMetric } from '../types/vitals';
import { getVitalStatus, getStatusLabel } from '../lib/thresholds';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { StatusBadge } from '../components/vitals/StatusBadge';

const metricLabels: Record<MetricKey, string> = { glucose: 'Glucose', heartRate: 'Heart rate', spo2: 'Blood oxygen', temperature: 'Body temperature' };

/** Summarizes readings that sit outside the user's preferred ranges. */
export function Alerts() {
  const { data, loading, error } = useVitals();
  const ranges = useSettingsStore((state) => state.ranges);
  if (loading) return <AlertsSkeleton />;
  if (error) return <section className="data-page"><Alert variant="destructive"><AlertTitle>Alerts unavailable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></section>;
  if (!data) return <EmptyAlerts />;

  const metrics: VitalMetric[] = [data.glucose, data.heartRate, data.spo2, data.temperature];
  const flagged = metrics.filter((reading) => getVitalStatus(reading.metric, reading.value, ranges[reading.metric]) !== 'normal');
  return <div className="data-page">
    <header className="page-heading"><div><p className="eyebrow">STAY INFORMED</p><h1>Alerts</h1><p className="page-subtitle">Status updates based on your personal ranges.</p></div></header>
    <Alert variant="default" className="alerts-note"><Info size={17} /><AlertDescription>Ranges are user-editable and should not replace guidance from a health professional.</AlertDescription></Alert>
    {flagged.length === 0 ? <Card className="all-clear-card"><CardContent><span className="all-clear-icon"><CheckCircle2 size={24} /></span><h2>Everything looks steady</h2><p>All recent readings are within your selected ranges.</p><StatusBadge status="normal" /></CardContent></Card> : <div className="alerts-list">{flagged.map((reading) => {
      const status = getVitalStatus(reading.metric, reading.value, ranges[reading.metric]);
      return <Card key={reading.metric} className="alert-reading-card"><CardContent><span className={`alert-reading-icon alert-${status}`}><BellRing size={18} /></span><div className="alert-reading-main"><strong>{metricLabels[reading.metric]}</strong><span>{reading.value.toLocaleString(undefined, { maximumFractionDigits: 1 })} {reading.unit} · {getStatusLabel(status)}</span><small>Updated {new Date(reading.recordedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></div><StatusBadge status={status} /><Button variant="ghost" size="sm" asChild><Link to={`/metric/${reading.metric}`}>Details</Link></Button></CardContent></Card>;
    })}</div>}
  </div>;
}

/** Shows loading placeholders while source status is prepared. */
function AlertsSkeleton() {
  return <div className="data-page"><Skeleton className="skeleton-heading" /><Card><CardContent><Skeleton className="history-skeleton-row" /><Skeleton className="history-skeleton-row" /></CardContent></Card></div>;
}

/** Explains that alerts need a connected device snapshot. */
function EmptyAlerts() {
  return <section className="empty-state"><CircleAlert size={24} /><h2>No status available</h2><p>Connect a device to check your latest readings.</p></section>;
}
