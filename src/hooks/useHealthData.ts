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

      const { data, error } = await supabase
        .from('health_entries')
        .select('*')
        .order('entry_date', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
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
      const { error } = await supabase
        .from('health_entries')
        .insert({
          user_id: userId,
          ...formData
        });

      if (error) throw error;
      await fetchEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'ajout');
      throw err;
    }
  };

  const updateEntry = async (id: string, formData: HealthEntryFormData) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('health_entries')
        .update({
          ...formData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      await fetchEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('health_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;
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
