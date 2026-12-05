import type { DeviceSource } from './types';
import type { DeviceEvent, MetricKey, VitalMetric, VitalReading, VitalsSnapshot } from '../../types/vitals';

/** Produces believable sample measurements behind the same contract used by future hardware. */
export class SimulatorSource implements DeviceSource {
  private timer: ReturnType<typeof setInterval> | null = null;
  private snapshot = createInitialSnapshot();
  private subscribers = new Set<(snapshot: VitalsSnapshot) => void>();
  private eventSubscribers = new Set<(event: DeviceEvent) => void>();

  /** Returns the initial simulator snapshot, with a short connection delay for realistic loading. */
  async connect(): Promise<VitalsSnapshot> {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 350));
    this.snapshot = { ...this.snapshot, connected: true };
    return this.snapshot;
  }

  /** Notifies subscribers as simulated readings change and returns a function that removes the listener. */
  subscribe(listener: (snapshot: VitalsSnapshot) => void): () => void {
    this.subscribers.add(listener);
    if (this.timer === null) {
      this.timer = window.setInterval(() => {
        this.snapshot = nextSnapshot(this.snapshot);
        this.subscribers.forEach((subscriber) => subscriber(this.snapshot));
      }, 5000);
    }
    return () => {
      this.subscribers.delete(listener);
      if (this.subscribers.size === 0 && this.timer !== null) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
    };
  }

  /** Subscribes to simulator events, including user-triggered fall demonstrations. */
  subscribeEvents(listener: (event: DeviceEvent) => void): () => void {
    this.eventSubscribers.add(listener);
    return () => this.eventSubscribers.delete(listener);
  }

  /** Emits a fall-detected event for testing the safety flow without wearable hardware. */
  simulateFall(): boolean {
    const event: DeviceEvent = { type: 'fall-detected', recordedAt: new Date().toISOString(), simulated: true };
    this.eventSubscribers.forEach((subscriber) => subscriber(event));
    return true;
  }

  /** Announces that this source supports simulator-only fall demonstrations. */
  getCapabilities(): { canSimulateFall: boolean } {
    return { canSimulateFall: true };
  }

  /** Marks the simulator disconnected and clears active subscriptions. */
  async disconnect(): Promise<void> {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.subscribers.clear();
    this.eventSubscribers.clear();
    this.snapshot = { ...this.snapshot, connected: false };
  }

  /** Identifies the active implementation without requiring UI-specific checks. */
  getLabel(): string {
    return 'H-Band Simulator';
  }
}

/** Builds stable starting values and a short, ordered history for each metric. */
function createInitialSnapshot(): VitalsSnapshot {
  const now = Date.now();
  const makeMetric = (metric: MetricKey, value: number, unit: string, step: number): VitalMetric => {
    const history = Array.from({ length: 12 }, (_, index) => {
      const timestamp = now - (11 - index) * 5 * 60_000;
      const offset = (Math.random() - 0.5) * step * 2;
      return reading(metric, round(value + offset, metric), unit, timestamp);
    });
    const latest = history[history.length - 1];
    return { metric, value: latest.value, unit, recordedAt: latest.recordedAt, history };
  };

  return {
    glucose: makeMetric('glucose', 102, 'mg/dL', 5),
    heartRate: makeMetric('heartRate', 72, 'BPM', 3),
    spo2: makeMetric('spo2', 98, '%', 1),
    temperature: makeMetric('temperature', 36.7, '°C', 0.15),
    connected: false,
    sourceLabel: 'H-Band Simulator',
  };
}

/** Creates a reading with a consistent ISO timestamp for sorting and display. */
function reading(metric: MetricKey, value: number, unit: string, timestamp: number): VitalReading {
  return { metric, value, unit, recordedAt: new Date(timestamp).toISOString() };
}

/** Applies small metric-specific changes and retains only the latest twelve samples. */
function nextSnapshot(snapshot: VitalsSnapshot): VitalsSnapshot {
  const ranges: Record<MetricKey, { min: number; max: number; step: number }> = {
    glucose: { min: 82, max: 128, step: 5 },
    heartRate: { min: 58, max: 96, step: 4 },
    spo2: { min: 95, max: 100, step: 1 },
    temperature: { min: 36.2, max: 37.1, step: 0.15 },
  };
  const updated = {} as Pick<VitalsSnapshot, MetricKey>;

  (Object.keys(ranges) as MetricKey[]).forEach((metric) => {
    const current = snapshot[metric];
    const range = ranges[metric];
    const value = round(Math.min(range.max, Math.max(range.min, current.value + (Math.random() - 0.5) * range.step)), metric);
    const latest = reading(metric, value, current.unit, Date.now());
    updated[metric] = { ...current, value, recordedAt: latest.recordedAt, history: [...current.history.slice(-11), latest] };
  });

  return { ...snapshot, ...updated };
}

/** Keeps temperature and sensor readings at their expected display precision. */
function round(value: number, metric: MetricKey): number {
  return metric === 'temperature' ? Math.round(value * 10) / 10 : Math.round(value);
}
