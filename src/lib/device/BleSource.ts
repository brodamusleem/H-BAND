import type { DeviceSource } from './types';
import type { DeviceEvent, VitalsSnapshot } from '../../types/vitals';

/** Reserves the Web Bluetooth implementation point without exposing incomplete hardware behavior to the UI. */
export class BleSource implements DeviceSource {
  /** Explains that Bluetooth integration must be implemented before a BLE connection can start. */
  async connect(): Promise<VitalsSnapshot> {
    throw new Error('Bluetooth hardware support is not configured yet.');
  }

  /** Rejects subscriptions until BLE measurement characteristics are configured. */
  subscribe(_listener: (snapshot: VitalsSnapshot) => void): () => void {
    throw new Error('Bluetooth hardware support is not configured yet.');
  }

  /** Reserves event subscriptions until BLE event characteristics are configured. */
  subscribeEvents(_listener: (event: DeviceEvent) => void): () => void {
    return () => undefined;
  }

  /** Keeps simulator-only actions unavailable when a real hardware source is selected. */
  simulateFall(): boolean {
    return false;
  }

  /** Announces that this source does not support simulator-only actions. */
  getCapabilities(): { canSimulateFall: boolean } {
    return { canSimulateFall: false };
  }

  /** Provides a no-op cleanup point for the future BLE connection lifecycle. */
  async disconnect(): Promise<void> {}

  /** Identifies the planned hardware adapter. */
  getLabel(): string {
    return 'H-Band Bluetooth';
  }
}
