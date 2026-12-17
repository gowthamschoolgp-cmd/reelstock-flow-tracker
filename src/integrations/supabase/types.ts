export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      delivered_batches: {
        Row: {
          delivered_at: string
          delivered_by: string | null
          id: string
          ml_size: number
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string
          delivered_by?: string | null
          id?: string
          ml_size: number
        }
        Update: {
          delivered_at?: string
          delivered_by?: string | null
          id?: string
          ml_size?: number
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          batch_id: string | null
          bundle_count: number
          bundle_weight_kg: number
          created_at: string
          created_by: string
          id: string
          ml_size: number
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          bundle_count: number
          bundle_weight_kg: number
          created_at?: string
          created_by?: string
          id?: string
          ml_size: number
        }
        Update: {
          batch_id?: string | null
          bundle_count?: number
          bundle_weight_kg?: number
          created_at?: string
          created_by?: string
          id?: string
          ml_size?: number
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "delivered_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      pack_entries: {
        Row: {
          batch_id: string | null
          bundle_count: number
          bundle_weight_kg: number
          created_at: string
          created_by: string
          id: string
          ml_size: number
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          bundle_count: number
          bundle_weight_kg: number
          created_at?: string
          created_by?: string
          id?: string
          ml_size: number
        }
        Update: {
          batch_id?: string | null
          bundle_count?: number
          bundle_weight_kg?: number
          created_at?: string
          created_by?: string
          id?: string
          ml_size?: number
        }
        Relationships: [
          {
            foreignKeyName: "pack_entries_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "delivered_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      reels: {
        Row: {
          batch_id: string | null
          cm: number
          company: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          die_no: string | null
          id: string
          ml_size: number | null
          reel_no: string
          size: string
          started_at: string | null
          started_by: string | null
          status: Database["public"]["Enums"]["reel_status"]
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          cm: number
          company: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          die_no?: string | null
          id?: string
          ml_size?: number | null
          reel_no: string
          size: string
          started_at?: string | null
          started_by?: string | null
          status?: Database["public"]["Enums"]["reel_status"]
          weight_kg: number
        }
        Update: {
          batch_id?: string | null
          cm?: number
          company?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          die_no?: string | null
          id?: string
          ml_size?: number | null
          reel_no?: string
          size?: string
          started_at?: string | null
          started_by?: string | null
          status?: Database["public"]["Enums"]["reel_status"]
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "reels_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "delivered_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wastage_entries: {
        Row: {
          batch_id: string | null
          created_at: string
          created_by: string
          id: string
          ml_size: number
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          ml_size: number
          weight_kg: number
        }
        Update: {
          batch_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          ml_size?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "wastage_entries_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "delivered_batches"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_production: {
        Args: { _reel_id: string }
        Returns: {
          batch_id: string | null
          cm: number
          company: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          die_no: string | null
          id: string
          ml_size: number | null
          reel_no: string
          size: string
          started_at: string | null
          started_by: string | null
          status: Database["public"]["Enums"]["reel_status"]
          weight_kg: number
        }
        SetofOptions: {
          from: "*"
          to: "reels"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      lookup_reel: {
        Args: { _reel_no: string }
        Returns: {
          batch_id: string | null
          cm: number
          company: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          die_no: string | null
          id: string
          ml_size: number | null
          reel_no: string
          size: string
          started_at: string | null
          started_by: string | null
          status: Database["public"]["Enums"]["reel_status"]
          weight_kg: number
        }[]
        SetofOptions: {
          from: "*"
          to: "reels"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      mark_ml_delivered: { Args: { _ml_size: number }; Returns: string }
      purge_delivered: { Args: Record<PropertyKey, never>; Returns: undefined }
      record_delivery: {
        Args: {
          _bundle_count: number
          _bundle_weight_kg: number
          _ml_size: number
        }
        Returns: undefined
      }
      reel_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          reel_count: number
          status: Database["public"]["Enums"]["reel_status"]
          total_weight_kg: number
        }[]
      }
      start_production: {
        Args: { _die_no: string; _ml_size: number; _reel_no: string }
        Returns: {
          batch_id: string | null
          cm: number
          company: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          die_no: string | null
          id: string
          ml_size: number | null
          reel_no: string
          size: string
          started_at: string | null
          started_by: string | null
          status: Database["public"]["Enums"]["reel_status"]
          weight_kg: number
        }
        SetofOptions: {
          from: "*"
          to: "reels"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "worker"
      reel_status: "in_stock" | "processing" | "completed" | "delivered"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "worker"],
      reel_status: ["in_stock", "processing", "completed", "delivered"],
    },
  },
} as const
