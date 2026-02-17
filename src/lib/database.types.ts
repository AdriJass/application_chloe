export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      health_entries: {
        Row: {
          id: string
          user_id: string
          entry_date: string
          sleep_hours: number
          medication_taken: boolean
          seizure_count: number
          notes: string
          mood: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entry_date: string
          sleep_hours?: number
          medication_taken?: boolean
          seizure_count?: number
          notes?: string
          mood?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          entry_date?: string
          sleep_hours?: number
          medication_taken?: boolean
          seizure_count?: number
          notes?: string
          mood?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
    CompositeTypes: {}
  }
}

export type HealthEntry = Database['public']['Tables']['health_entries']['Row'];
export type HealthEntryInsert = Database['public']['Tables']['health_entries']['Insert'];
export type HealthEntryUpdate = Database['public']['Tables']['health_entries']['Update'];
