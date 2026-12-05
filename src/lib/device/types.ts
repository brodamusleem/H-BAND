import type { DeviceEvent, VitalsSnapshot } from '../../types/vitals';

/** Defines the device boundary so UI code never depends on simulator or BLE details. */
export interface DeviceSource {
  /** Connects to the source and returns the first available snapshot. */
  connect(): Promise<VitalsSnapshot>;
  /** Starts updates and returns a cleanup function for the subscription. */
  subscribe(listener: (snapshot: VitalsSnapshot) => void): () => void;
  /** Subscribes to device events such as fall detection and returns a cleanup function. */
  subscribeEvents(listener: (event: DeviceEvent) => void): () => void;
  /** Triggers a supported device simulation and reports whether the source accepted it. */
  simulateFall(): boolean;
  /** Reports source capabilities so the UI can expose compatible controls. */
  getCapabilities(): { canSimulateFall: boolean };
  /** Releases device resources and stops pending updates. */
  disconnect(): Promise<void>;
  /** Returns a human-readable source label suitable for app diagnostics. */
  getLabel(): string;
}
