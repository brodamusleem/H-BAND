import { Droplets, HeartPulse, Thermometer, Waves } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MetricRange } from '../../types/settings';
import type { MetricKey, VitalMetric } from '../../types/vitals';
import { getVitalStatus } from '../../lib/thresholds';
import { Card } from '../ui/card';
import { Sparkline } from './Sparkline';
import { StatusBadge } from './StatusBadge';

const metricDetails: Record<MetricKey, { label: string; icon: typeof HeartPulse; tint: string }> = {
  glucose: { label: 'Glucose', icon: Droplets, tint: '#3b8b88' },
  heartRate: { label: 'Heart rate', icon: HeartPulse, tint: '#c65e67' },
  spo2: { label: 'Blood oxygen', icon: Waves, tint: '#5484ba' },
  temperature: { label: 'Temperature', icon: Thermometer, tint: '#c58245' },
};

/** Presents one vital reading, its labelled status, and a miniature recent trend. */
export function VitalCard({ vital, range }: { vital: VitalMetric; range: MetricRange }) {
  const detail = metricDetails[vital.metric];
  const Icon = detail.icon;
  const status = getVitalStatus(vital.metric, vital.value, range);
  const value = new Intl.NumberFormat(undefined, { maximumFractionDigits: vital.metric === 'temperature' ? 1 : 0 }).format(vital.value);
  return <Link to={`/metric/${vital.metric}`} className="vital-card-link" aria-label={`View ${detail.label} details`}>
    <Card className="vital-card">
      <div className="vital-card-top"><span className="vital-icon" style={{ color: detail.tint, backgroundColor: `${detail.tint}15` }}><Icon size={18} /></span><StatusBadge status={status} /></div>
      <div className="vital-label">{detail.label}</div>
      <div className="vital-reading"><span>{value}</span><small>{vital.unit}</small></div>
      <div className="vital-card-bottom"><Sparkline history={vital.history} color={detail.tint} /><span>Last hour</span></div>
    </Card>
  </Link>;
}
