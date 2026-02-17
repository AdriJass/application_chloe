/*
  # Health Tracking Application Database Schema

  1. New Tables
    - `health_entries`
      - `id` (uuid, primary key) - Unique identifier for each entry
      - `user_id` (uuid) - Reference to the authenticated user
      - `entry_date` (date) - Date of the health entry
      - `sleep_hours` (numeric) - Number of hours slept
      - `medication_taken` (boolean) - Whether medication was taken
      - `seizure_count` (integer) - Number of seizures/crises
      - `notes` (text) - Optional notes for the day
      - `mood` (text) - User's mood (optional)
      - `created_at` (timestamptz) - Timestamp of record creation
      - `updated_at` (timestamptz) - Timestamp of last update

  2. Security
    - Enable RLS on `health_entries` table
    - Add policy for authenticated users to read their own entries
    - Add policy for authenticated users to insert their own entries
    - Add policy for authenticated users to update their own entries
    - Add policy for authenticated users to delete their own entries

  3. Indexes
    - Index on user_id for faster queries
    - Index on entry_date for date-based filtering
    - Unique constraint on (user_id, entry_date) to prevent duplicate entries per day
*/

CREATE TABLE IF NOT EXISTS health_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  entry_date date NOT NULL,
  sleep_hours numeric(4,2) DEFAULT 0,
  medication_taken boolean DEFAULT false,
  seizure_count integer DEFAULT 0,
  notes text DEFAULT '',
  mood text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, entry_date)
);

ALTER TABLE health_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own health entries"
  ON health_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own health entries"
  ON health_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own health entries"
  ON health_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own health entries"
  ON health_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_health_entries_user_id ON health_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_health_entries_entry_date ON health_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_health_entries_user_date ON health_entries(user_id, entry_date DESC);