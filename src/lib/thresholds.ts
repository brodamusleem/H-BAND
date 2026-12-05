import type { MetricRange } from '../types/settings';
import type { MetricKey } from '../types/vitals';

export type VitalStatus = 'normal' | 'warning' | 'critical';

/** Returns a text status for a reading using the user's saved normal range. */
export function getVitalStatus(metric: MetricKey, value: number, range: MetricRange): VitalStatus {
  const limits: Record<MetricKey, { criticalLow: number; criticalHigh: number }> = {
    glucose: { criticalLow: 54, criticalHigh: 180 },
    heartRate: { criticalLow: 50, criticalHigh: 120 },
    spo2: { criticalLow: 90, criticalHigh: 101 },
    temperature: { criticalLow: 35.5, criticalHigh: 38.1 },
  };
  if (value < limits[metric].criticalLow || value >= limits[metric].criticalHigh) return 'critical';
  if (value < range.low || (range.high !== null && value > range.high)) return 'warning';
  return 'normal';
}

/** Returns a short human-readable explanation for the current metric status. */
export function getStatusLabel(status: VitalStatus): string {
  return status === 'normal' ? 'Normal' : status === 'warning' ? 'Warning' : 'Critical';
}
