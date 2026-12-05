import { useState } from 'react';
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import type { VitalMetric } from '../../types/vitals';
import { ChartContainer } from '../ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const periods = { '1h': 12, '6h': 72, '24h': 288, '7d': 2016 } as const;

/** Displays a responsive time-series chart with selectable history windows. */
export function MetricChart({ vital }: { vital: VitalMetric }) {
  const [period, setPeriod] = useState<keyof typeof periods>('1h');
  const visible = vital.history.slice(-Math.max(2, Math.min(vital.history.length, periods[period])));
  const data = visible.map((reading) => ({ ...reading, time: new Date(reading.recordedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }));
  const config = { [vital.metric]: { label: vital.metric, color: '#0b6f6b' } };
  return <div className="metric-chart-wrap">
    <div className="metric-chart-toolbar"><span className="metric-chart-unit">{vital.unit} · updated {new Date(vital.recordedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><div className="chart-period-select"><Select value={period} onValueChange={(value) => setPeriod(value as keyof typeof periods)}><SelectTrigger aria-label="Chart time period"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(periods).map((key) => <SelectItem key={key} value={key}>{key}</SelectItem>)}</SelectContent></Select></div></div>
    <ChartContainer id={`chart-${vital.metric}`} config={config} className="metric-chart">
      <LineChart data={data} margin={{ top: 8, right: 10, bottom: 4, left: -18 }}>
        <CartesianGrid vertical={false} stroke="#e8eeee" strokeDasharray="3 5" />
        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#899b9a', fontSize: 11 }} minTickGap={28} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#899b9a', fontSize: 11 }} domain={['dataMin - 2', 'dataMax + 2']} />
        <Tooltip content={({ active, payload }) => {
          const item = payload?.[0];
          if (!active || !item) return null;
          return <div className="chart-tooltip"><strong>{String(item.value)} {vital.unit}</strong><span>{String(item.payload?.time ?? '')}</span></div>;
        }} />
        <Line type="monotone" dataKey="value" stroke="#0b6f6b" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: '#0b6f6b', stroke: '#fff', strokeWidth: 2 }} />
      </LineChart>
    </ChartContainer>
  </div>;
}
