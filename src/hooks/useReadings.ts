import { useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useVitals } from './useVitals';
import type { MetricKey, VitalReading } from '../types/vitals';

interface StoredReading extends VitalReading {
  id?: string;
}

interface ReadingRow {
  id: number;
  type: 'glucose' | 'heart_rate' | 'spo2' | 'temperature';
  value: number;
  recorded_at: string;
}

/** Converts a database vital type to the UI's established metric key. */
function toMetricKey(type: ReadingRow['type']): MetricKey {
  return type === 'heart_rate' ? 'heartRate' : type;
}

/** Loads account history from Supabase or the active device's recent buffer in demo mode. */
export function useReadings() {
  const { data: vitals, loading: vitalsLoading, error: vitalsError } = useVitals();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const latestVitals = useRef(vitals);
  latestVitals.current = vitals;
  const lastSavedMinute = useRef<Record<string, string>>({});
  const fallback = vitals ? [vitals.glucose, vitals.heartRate, vitals.spo2, vitals.temperature].flatMap((metric) => metric.history) : [];
  const history = useQuery({
    queryKey: ['readings', user?.id],
    enabled: Boolean(supabase && isSupabaseConfigured && user),
    queryFn: async (): Promise<StoredReading[]> => {
      if (!supabase || !user) return [];
      const { data, error } = await supabase.from('readings').select('id, type, value, recorded_at').eq('user_id', user.id).order('recorded_at', { ascending: false }).limit(500);
      if (error) throw error;
      return ((data ?? []) as ReadingRow[]).map((row) => ({ id: String(row.id), metric: toMetricKey(row.type), value: Number(row.value), unit: row.type === 'glucose' ? 'mg/dL' : row.type === 'heart_rate' ? 'bpm' : row.type === 'spo2' ? '%' : '°C', recordedAt: row.recorded_at }));
    },
  });

  /** Persists the latest four readings once per device timestamp for signed-in users. */
  async function saveCurrentReadings(): Promise<void> {
    const current = latestVitals.current;
    if (!supabase || !user || !current) return;
    const latest = [current.glucose, current.heartRate, current.spo2, current.temperature];
    const rows = latest.flatMap((metric) => {
      const type: ReadingRow['type'] = metric.metric === 'heartRate' ? 'heart_rate' : metric.metric;
      const time = new Date(metric.recordedAt).getTime();
      if (!Number.isFinite(time)) return [];
      const minuteKey = new Date(Math.floor(time / 60_000) * 60_000).toISOString();
      if (lastSavedMinute.current[type] === minuteKey) return [];
      return [{ user_id: user.id, type, value: metric.value, source: 'simulator' as const, recorded_at: metric.recordedAt }];
    });
    if (rows.length === 0) return;
    const { error } = await supabase.from('readings').insert(rows);
    if (error) throw error;
    rows.forEach((row) => { lastSavedMinute.current[row.type] = new Date(Math.floor(new Date(row.recorded_at).getTime() / 60_000) * 60_000).toISOString(); });
    await queryClient.invalidateQueries({ queryKey: ['readings', user.id] });
  }

  return { readings: history.data ?? fallback, loading: history.isLoading || (vitalsLoading && !user), error: history.error instanceof Error ? history.error.message : vitalsError, saveCurrentReadings, isPersisted: Boolean(user && isSupabaseConfigured) };
}
