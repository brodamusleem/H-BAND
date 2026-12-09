import type { MetricKey } from './vitals';

/** Describes editable normal-range boundaries for a vital metric. */
export interface MetricRange {
  low: number;
  high: number | null;
}

/** Stores the user's emergency contact details for SOS escalation. */
export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

/** Holds the locally persisted preferences used by dashboard and alerts. */
export interface HealthSettings {
  ranges: Record<MetricKey, MetricRange>;
  emergencyContact: EmergencyContact;
  darkMode: boolean;
}
