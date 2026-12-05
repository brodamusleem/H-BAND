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
  id: string;
  metric: MetricKey;
  value: number;
  unit: string;
  recorded_at: string;
}

/** Loads account history from Supabase or the active device's recent buffer in demo mode. */
export function useReadings() {
  const { data: vitals, loading: vitalsLoading, error: vitalsError } = useVitals();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const latestVitals = useRef(vitals);
  latestVitals.current = vitals;
  const lastSavedAt = useRef<string | null>(null);
  const fallback = vitals ? [vitals.glucose, vitals.heartRate, vitals.spo2, vitals.temperature].flatMap((metric) => metric.history) : [];
  const history = useQuery({
    queryKey: ['readings', user?.id],
    enabled: Boolean(supabase && isSupabaseConfigured && user),
    queryFn: async (): Promise<StoredReading[]> => {
      if (!supabase || !user) return [];
      const { data, error } = await supabase.from('readings').select('id, metric, value, unit, recorded_at').eq('user_id', user.id).order('recorded_at', { ascending: false }).limit(500);
      if (error) throw error;
      return ((data ?? []) as ReadingRow[]).map((row) => ({ id: row.id, metric: row.metric, value: Number(row.value), unit: row.unit, recordedAt: row.recorded_at }));
    },
  });

  /** Persists the latest four readings once per device timestamp for signed-in users. */
  async function saveCurrentReadings(): Promise<void> {
    const current = latestVitals.current;
    if (!supabase || !user || !current) return;
    const latest = [current.glucose, current.heartRate, current.spo2, current.temperature];
    const recordedAt = latest.map((metric) => metric.recordedAt).sort().at(-1) ?? '';
    if (!recordedAt || lastSavedAt.current === recordedAt) return;
    const rows = latest.map((metric) => ({ user_id: user.id, metric: metric.metric, value: metric.value, unit: metric.unit, recorded_at: metric.recordedAt }));
    const { error } = await supabase.from('readings').insert(rows);
    if (error) throw error;
    lastSavedAt.current = recordedAt;
    await queryClient.invalidateQueries({ queryKey: ['readings', user.id] });
  }

  return { readings: history.data ?? fallback, loading: history.isLoading || (vitalsLoading && !user), error: history.error instanceof Error ? history.error.message : vitalsError, saveCurrentReadings, isPersisted: Boolean(user && isSupabaseConfigured) };
}
