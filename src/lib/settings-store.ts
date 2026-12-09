import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EmergencyContact, HealthSettings, MetricRange } from '../types/settings';
import type { MetricKey } from '../types/vitals';

interface SettingsStore extends HealthSettings {
  updateRange: (metric: MetricKey, range: MetricRange) => void;
  updateEmergencyContact: (contact: EmergencyContact) => void;
  setDarkMode: (darkMode: boolean) => void;
}

const defaults: HealthSettings = {
  ranges: { glucose: { low: 70, high: 140 }, heartRate: { low: 60, high: 100 }, spo2: { low: 95, high: null }, temperature: { low: 36.1, high: 37.2 } },
  emergencyContact: { name: '', phone: '', relationship: '' },
  darkMode: false,
};

/** Persists user-editable thresholds, emergency contact, and theme preferences locally. */
export const useSettingsStore = create<SettingsStore>()(persist((set) => ({
  ...defaults,
  updateRange: (metric, range) => set((state) => ({ ranges: { ...state.ranges, [metric]: range } })),
  updateEmergencyContact: (emergencyContact) => set({ emergencyContact }),
  setDarkMode: (darkMode) => set({ darkMode }),
}), { name: 'h-band-settings', partialize: (state) => ({ ranges: state.ranges, emergencyContact: state.emergencyContact, darkMode: state.darkMode }) }));
