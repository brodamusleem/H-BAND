/** Shared types for vital signs and device connections. */
export type MetricKey = 'glucose' | 'heartRate' | 'spo2' | 'temperature';

/** Describes a device event that can drive a user-facing safety flow. */
export interface DeviceEvent {
  type: 'fall-detected';
  recordedAt: string;
  simulated: boolean;
}

/** Describes a single timestamped measurement from a device source. */
export interface VitalReading {
  metric: MetricKey;
  value: number;
  unit: string;
  recordedAt: string;
}

/** Holds the latest reading and recent samples for one metric. */
export interface VitalMetric {
  metric: MetricKey;
  value: number;
  unit: string;
  recordedAt: string;
  history: VitalReading[];
}

/** Snapshot exposed to the UI by the useVitals hook. */
export interface VitalsSnapshot {
  glucose: VitalMetric;
  heartRate: VitalMetric;
  spo2: VitalMetric;
  temperature: VitalMetric;
  connected: boolean;
  sourceLabel: string;
}

/** Describes the source lifecycle state exposed by useVitals. */
export interface VitalsState {
  data: VitalsSnapshot | null;
  loading: boolean;
  error: string | null;
  lastEvent: DeviceEvent | null;
  canSimulateFall: boolean;
  simulateFall: () => void;
}
