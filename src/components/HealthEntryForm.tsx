import { useState, useEffect } from 'react';
import { Plus, Save } from 'lucide-react';
import type { HealthEntryFormData } from '../types';
import type { HealthEntry } from '../lib/database.types';

interface HealthEntryFormProps {
  onSubmit: (data: HealthEntryFormData) => Promise<void>;
  existingEntry?: HealthEntry;
  onCancel?: () => void;
}

export function HealthEntryForm({ onSubmit, existingEntry, onCancel }: HealthEntryFormProps) {
  const [formData, setFormData] = useState<HealthEntryFormData>({
    entry_date: new Date().toISOString().split('T')[0],
    sleep_hours: 0,
    medication_taken: false,
    seizure_count: 0,
    notes: '',
    mood: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (existingEntry) {
      setFormData({
        entry_date: existingEntry.entry_date,
        sleep_hours: existingEntry.sleep_hours,
        medication_taken: existingEntry.medication_taken,
        seizure_count: existingEntry.seizure_count,
        notes: existingEntry.notes,
        mood: existingEntry.mood
      });
    }
  }, [existingEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      if (!existingEntry) {
        setFormData({
          entry_date: new Date().toISOString().split('T')[0],
          sleep_hours: 0,
          medication_taken: false,
          seizure_count: 0,
          notes: '',
          mood: ''
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        {existingEntry ? 'Modifier l\'entrée' : 'Nouvelle entrée de santé'}
      </h2>

      <div>
        <label htmlFor="entry_date" className="block text-sm font-medium text-gray-700 mb-1">
          Date
        </label>
        <input
          type="date"
          id="entry_date"
          value={formData.entry_date}
          onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div>
        <label htmlFor="sleep_hours" className="block text-sm font-medium text-gray-700 mb-1">
          Heures de sommeil
        </label>
        <input
          type="number"
          id="sleep_hours"
          step="0.5"
          min="0"
          max="24"
          value={formData.sleep_hours}
          onChange={(e) => setFormData({ ...formData, sleep_hours: parseFloat(e.target.value) || 0 })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="medication_taken"
          checked={formData.medication_taken}
          onChange={(e) => setFormData({ ...formData, medication_taken: e.target.checked })}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="medication_taken" className="ml-2 text-sm font-medium text-gray-700">
          Médicament pris
        </label>
      </div>

      <div>
        <label htmlFor="seizure_count" className="block text-sm font-medium text-gray-700 mb-1">
          Nombre de crises
        </label>
        <input
          type="number"
          id="seizure_count"
          min="0"
          value={formData.seizure_count}
          onChange={(e) => setFormData({ ...formData, seizure_count: parseInt(e.target.value) || 0 })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div>
        <label htmlFor="mood" className="block text-sm font-medium text-gray-700 mb-1">
          Humeur
        </label>
        <select
          id="mood"
          value={formData.mood}
          onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sélectionner</option>
          <option value="excellent">Excellent</option>
          <option value="bien">Bien</option>
          <option value="moyen">Moyen</option>
          <option value="fatigué">Fatigué</option>
          <option value="difficile">Difficile</option>
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Notes additionnelles..."
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {existingEntry ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isSubmitting ? 'Enregistrement...' : existingEntry ? 'Mettre à jour' : 'Ajouter'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
