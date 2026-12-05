import type { VitalReading } from '../../types/vitals';

/** Renders a compact trend line from recent readings without taking over the chart scale. */
export function Sparkline({ history, color = '#0b6f6b' }: { history: VitalReading[]; color?: string }) {
  const values = history.map((item) => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => `${(index / Math.max(values.length - 1, 1)) * 100},${28 - ((value - min) / range) * 22}`).join(' ');
  return <svg className="vital-sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="Recent readings trend"><polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
