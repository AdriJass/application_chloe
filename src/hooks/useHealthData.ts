import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { HealthEntry } from '../lib/database.types';
import type { HealthEntryFormData } from '../types';

export function useHealthData(userId: string | null) {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      fetchEntries();
    } else {
      setEntries([]);
      setLoading(false);
    }
  }, [userId]);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: err } = await (supabase
        .from('health_entries')
        .select('*')
        .order('entry_date', { ascending: false }) as any);

      if (err) throw err;
      setEntries((data || []) as HealthEntry[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des données');
      console.error('Error fetching entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const addEntry = async (formData: HealthEntryFormData) => {
    if (!userId) return;

    try {
      const insertData = {
        user_id: userId,
        entry_date: formData.entry_date,
        sleep_hours: formData.sleep_hours,
        medication_taken: formData.medication_taken,
        seizure_count: formData.seizure_count,
        notes: formData.notes,
        mood: formData.mood
      };

      const { error: err } = await (supabase
        .from('health_entries')
        .insert([insertData] as any) as any);

      if (err) throw err;
      await fetchEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'ajout');
      throw err;
    }
  };

  const updateEntry = async (id: string, formData: HealthEntryFormData) => {
    if (!userId) return;

    try {
      const updateData = {
        entry_date: formData.entry_date,
        sleep_hours: formData.sleep_hours,
        medication_taken: formData.medication_taken,
        seizure_count: formData.seizure_count,
        notes: formData.notes,
        mood: formData.mood,
        updated_at: new Date().toISOString()
      };

      // @ts-ignore
      const updateResult = await supabase
        .from('health_entries')
        // @ts-ignore
        .update(updateData)
        .eq('id', id);
      const { error: err } = updateResult;

      if (err) throw err;
      await fetchEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      const { error: err } = await (supabase
        .from('health_entries')
        .delete()
        .eq('id', id) as any);

      if (err) throw err;
      await fetchEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      throw err;
    }
  };

  return {
    entries,
    loading,
    error,
    addEntry,
    updateEntry,
    deleteEntry,
    refreshEntries: fetchEntries
  };
}
