import { useSyncExternalStore } from 'react';
import { deviceSource } from '../lib/device';
import type { DeviceEvent, VitalsSnapshot, VitalsState } from '../types/vitals';

interface SharedVitalsState {
  data: VitalsSnapshot | null;
  loading: boolean;
  error: string | null;
  lastEvent: DeviceEvent | null;
}

let sharedState: SharedVitalsState = { data: null, loading: true, error: null, lastEvent: null };
const listeners = new Set<() => void>();
let unsubscribeVitals: (() => void) | null = null;
let unsubscribeEvents: (() => void) | null = null;
let sourceCycle = 0;

/** Publishes a shared state update to every mounted useVitals consumer. */
function notifyConsumers(): void {
  listeners.forEach((listener) => listener());
}

/** Starts the selected device once and shares its readings and events across the UI. */
function connectSource(): void {
  const cycle = ++sourceCycle;
  void deviceSource.connect().then((data) => {
    if (cycle !== sourceCycle) return;
    sharedState = { ...sharedState, data, loading: false, error: null };
    notifyConsumers();
    unsubscribeVitals = deviceSource.subscribe((nextData) => {
      sharedState = { ...sharedState, data: nextData };
      notifyConsumers();
    });
    unsubscribeEvents = deviceSource.subscribeEvents((lastEvent) => {
      sharedState = { ...sharedState, lastEvent };
      notifyConsumers();
    });
  }).catch((sourceError: unknown) => {
    if (cycle !== sourceCycle) return;
    sharedState = { ...sharedState, loading: false, error: sourceError instanceof Error ? sourceError.message : 'Unable to connect to the device source.' };
    notifyConsumers();
  });
}

/** Subscribes a UI consumer to shared device state and manages the source lifecycle. */
function subscribeToVitals(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) connectSource();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      sourceCycle += 1;
      unsubscribeVitals?.();
      unsubscribeEvents?.();
      unsubscribeVitals = null;
      unsubscribeEvents = null;
      void deviceSource.disconnect();
      sharedState = { ...sharedState, data: null, loading: true, error: null, lastEvent: null };
    }
  };
}

/** Returns the current shared snapshot for React's external-store subscription. */
function getVitalsSnapshot(): SharedVitalsState {
  return sharedState;
}

/** Connects the selected DeviceSource and streams its typed readings into UI components. */
export function useVitals(): VitalsState {
  const state = useSyncExternalStore(subscribeToVitals, getVitalsSnapshot, getVitalsSnapshot);
  return { ...state, canSimulateFall: deviceSource.getCapabilities().canSimulateFall, simulateFall: () => { deviceSource.simulateFall(); } };
}
