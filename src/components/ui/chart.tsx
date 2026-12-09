import type { CSSProperties, ReactElement } from 'react';
import { ResponsiveContainer } from 'recharts';
import { cn } from '../../lib/utils';

export type ChartConfig = Record<string, { label: string; color: string }>;

/** Renders a responsive chart frame and registers H-Band series colors as CSS variables. */
export function ChartContainer({ id, config, className, children }: { id: string; config: ChartConfig; className?: string; children: ReactElement }) {
  const variables = Object.fromEntries(Object.entries(config).map(([key, value]) => [`--color-${key}`, value.color])) as CSSProperties;
  return <div id={id} className={cn('ui-chart', className)} style={variables}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>;
}

/** Provides a compact tooltip surface for chart labels and values. */
export function ChartTooltipContent({ title, value, color }: { title: string; value: string; color: string }) {
  return <div className="ui-chart-tooltip"><span className="ui-chart-tooltip-dot" style={{ background: color }} /><span>{title}</span><strong>{value}</strong></div>;
}
