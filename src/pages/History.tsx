import { Activity, CalendarDays, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useReadings } from '../hooks/useReadings';
import type { MetricKey } from '../types/vitals';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Skeleton } from '../components/ui/skeleton';
import { StatusBadge } from '../components/vitals/StatusBadge';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { useSettingsStore } from '../lib/settings-store';
import { getVitalStatus } from '../lib/thresholds';

const metricLabels: Record<MetricKey, string> = { glucose: 'Glucose', heartRate: 'Heart rate', spo2: 'SpO₂', temperature: 'Temperature' };

/** Lists recent readings with a metric filter and clear status labels. */
export function History() {
  const { readings, loading, error } = useReadings();
  const [filter, setFilter] = useState<'all' | MetricKey>('all');
  const ranges = useSettingsStore((state) => state.ranges);
  const visible = useMemo(() => readings.filter((item) => filter === 'all' || item.metric === filter).sort((first, second) => new Date(second.recordedAt).getTime() - new Date(first.recordedAt).getTime()), [readings, filter]);

  if (loading) return <HistorySkeleton />;
  if (error) return <section className="data-page"><Alert variant="destructive"><AlertTitle>History unavailable</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></section>;

  return <div className="data-page">
    <header className="page-heading"><div><p className="eyebrow">YOUR DATA</p><h1>History</h1><p className="page-subtitle">Browse recent measurements from your device.</p></div><div className="history-controls"><Select value={filter} onValueChange={(value) => setFilter(value as 'all' | MetricKey)}><SelectTrigger aria-label="Filter history by metric"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All metrics</SelectItem>{Object.entries(metricLabels).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select><Button variant="outline" size="sm" onClick={() => downloadReadings(visible)} disabled={visible.length === 0}><Download size={15} /> Export</Button></div></header>
    {visible.length === 0 ? <EmptyHistory /> : <Card className="history-card"><CardContent className="history-card-content"><TableContainer><Table><TableHeader><TableRow><TableHead>Metric</TableHead><TableHead>Reading</TableHead><TableHead>Recorded</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{visible.map((reading, index) => <TableRow key={`${reading.metric}-${reading.recordedAt}-${index}`}><TableCell><span className="history-metric-cell"><Activity size={16} />{metricLabels[reading.metric]}</span></TableCell><TableCell><strong className="tabular-reading">{reading.value.toLocaleString(undefined, { maximumFractionDigits: 1 })} {reading.unit}</strong></TableCell><TableCell>{new Date(reading.recordedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</TableCell><TableCell><StatusBadge status={getVitalStatus(reading.metric, reading.value, ranges[reading.metric])} /></TableCell></TableRow>)}</TableBody></Table></TableContainer></CardContent></Card>}
  </div>;
}

/** Exports the currently visible readings as a CSV download created in the browser. */
function downloadReadings(rows: Array<{ metric: MetricKey; value: number; unit: string; recordedAt: string }>): void {
  const header = 'Metric,Value,Unit,Recorded at';
  const lines = rows.map((row) => `${metricLabels[row.metric]},${row.value},${row.unit},${row.recordedAt}`);
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'h-band-readings.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Shows placeholders while account history is fetched. */
function HistorySkeleton() {
  return <div className="data-page"><div className="page-heading"><div><Skeleton className="skeleton-eyebrow" /><Skeleton className="skeleton-heading" /></div></div><Card><CardContent>{Array.from({ length: 5 }, (_, index) => <Skeleton className="history-skeleton-row" key={index} />)}</CardContent></Card></div>;
}

/** Explains when the selected device has not collected readings for this view. */
function EmptyHistory() {
  return <section className="empty-state"><div className="empty-state-icon"><CalendarDays size={24} /></div><h2>No readings in this view</h2><p>New measurements will appear here as your device records them.</p></section>;
}
