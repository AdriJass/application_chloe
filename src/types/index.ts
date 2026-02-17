export interface HealthEntryFormData {
  entry_date: string;
  sleep_hours: number;
  medication_taken: boolean;
  seizure_count: number;
  notes: string;
  mood: string;
}

export type TimeRange = 'week' | 'month';

export interface ChartDataPoint {
  date: string;
  value: number;
}
