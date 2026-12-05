import { ArrowLeft, Info } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useReadings } from '../hooks/useReadings';
import { useVitals } from '../hooks/useVitals';
import { useSettingsStore } from '../lib/settings-store';
import { getVitalStatus } from '../lib/thresholds';
import type { MetricKey, VitalMetric, VitalReading } from '../types/vitals';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { MetricChart } from '../components/vitals/MetricChart';
import { StatusBadge } from '../components/vitals/StatusBadge';

const metricLabels: Record<MetricKey, string> = { glucose: 'Glucose', heartRate: 'Heart rate', spo2: 'Blood oxygen', temperature: 'Body temperature' };

/** Shows one vital's latest value, trend chart, and supporting history. */
export function MetricDetail() {
  const { metric: metricParam } = useParams<{ metric: string }>();
  const { data, loading, error } = useVitals();
  const { readings, loading: historyLoading } = useReadings();
  const ranges = useSettingsStore((state) => state.ranges);
  const metric = isMetricKey(metricParam) ? metricParam : null;

  if (loading || historyLoading) return <MetricSkeleton />;
  if (error) return <section className="data-page"><Alert variant="destructive"><AlertTitle>Reading unavailable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></section>;
  if (!metric || !data) return <Alert variant="warning"><AlertTitle>Metric not found</AlertTitle><AlertDescription>Choose one of the four health metrics from the dashboard.</AlertDescription></Alert>;

  const current = data[metric];
  const storedHistory: VitalReading[] = readings.filter((reading) => reading.metric === metric).sort((first, second) => new Date(first.recordedAt).getTime() - new Date(second.recordedAt).getTime());
  const vital: VitalMetric = { ...current, history: storedHistory.length > 1 ? storedHistory.slice(-240) : current.history };
  const status = getVitalStatus(metric, current.value, ranges[metric]);

  return <div className="data-page">
    <Button variant="ghost" size="sm" asChild><Link to="/"><ArrowLeft size={16} /> Back to overview</Link></Button>
    <header className="metric-detail-heading"><div><p className="eyebrow">VITAL DETAILS</p><h1>{metricLabels[metric]}</h1><p className="page-subtitle">Recent measurements and personal range.</p></div><StatusBadge status={status} /></header>
    <Card className="metric-hero-card"><CardContent className="metric-hero-content"><div><span className="metric-hero-label">Latest reading</span><div className="metric-hero-value">{current.value.toLocaleString(undefined, { maximumFractionDigits: 1 })}<small>{current.unit}</small></div></div><div className="metric-range-box"><span>Your normal range</span><strong>{formatRange(metric, ranges[metric])}</strong></div></CardContent></Card>
    <Card><CardHeader><CardTitle>Trend</CardTitle><CardDescription>Values recorded by your device over time.</CardDescription></CardHeader><CardContent><MetricChart vital={vital} /></CardContent></Card>
    <Alert className="medical-note"><Info size={16} /><AlertDescription>These personal ranges are editable and are not medical advice. Contact a qualified health professional if you have concerns.</AlertDescription></Alert>
  </div>;
}

/** Validates a route parameter against the shared metric key set. */
function isMetricKey(value: string | undefined): value is MetricKey {
  return value === 'glucose' || value === 'heartRate' || value === 'spo2' || value === 'temperature';
}

/** Formats one metric's user-configured threshold range. */
function formatRange(metric: MetricKey, range: { low: number; high: number | null }): string {
  const digits = metric === 'temperature' ? 1 : 0;
  return range.high === null ? `≥ ${range.low.toFixed(digits)} ${unitFor(metric)}` : `${range.low.toFixed(digits)}–${range.high.toFixed(digits)} ${unitFor(metric)}`;
}

/** Returns the display unit for a metric in the range summary. */
function unitFor(metric: MetricKey): string {
  return metric === 'glucose' ? 'mg/dL' : metric === 'heartRate' ? 'BPM' : metric === 'spo2' ? '%' : '°C';
}

/** Displays a chart placeholder while the device and history are loading. */
function MetricSkeleton() {
  return <div className="data-page"><Skeleton className="skeleton-heading" /><Card><CardContent><Skeleton className="metric-chart-skeleton" /></CardContent></Card></div>;
}
