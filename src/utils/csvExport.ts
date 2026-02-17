import type { HealthEntry } from '../lib/database.types';

export function exportToCSV(entries: HealthEntry[], filename: string = 'health_data.csv') {
  const headers = [
    'Date',
    'Heures de sommeil',
    'Médicament pris',
    'Nombre de crises',
    'Humeur',
    'Notes'
  ];

  const rows = entries.map(entry => [
    new Date(entry.entry_date).toLocaleDateString('fr-FR'),
    entry.sleep_hours.toString(),
    entry.medication_taken ? 'Oui' : 'Non',
    entry.seizure_count.toString(),
    entry.mood || '',
    `"${entry.notes.replace(/"/g, '""')}"`
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
