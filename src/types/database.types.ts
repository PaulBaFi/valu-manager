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
      appointment_services: {
        Row: {
          appointment_id: string | null
          duration_minutes: number
          final_price: number | null
          id: string
          pricing_notes: string | null
          quoted_price: number | null
          service_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          duration_minutes: number
          final_price?: number | null
          id?: string
          pricing_notes?: string | null
          quoted_price?: number | null
          service_id?: string | null
          status?: string | null
        }
        Update: {
          appointment_id?: string | null
          duration_minutes?: number
          final_price?: number | null
          id?: string
          pricing_notes?: string | null
          quoted_price?: number | null
          service_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_services_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_services_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "appointment_services_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_specialists: {
        Row: {
          appointment_service_id: string | null
          ends_at: string
          id: string
          specialist_id: string | null
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_service_id?: string | null
          ends_at: string
          id?: string
          specialist_id?: string | null
          starts_at: string
        }
        Update: {
          appointment_service_id?: string | null
          ends_at?: string
          id?: string
          specialist_id?: string | null
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_specialists_appointment_service_id_fkey"
            columns: ["appointment_service_id"]
            isOneToOne: false
            referencedRelation: "appointment_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_specialists_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_specialists_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      appointment_status_history: {
        Row: {
          appointment_id: string | null
          changed_at: string | null
          changed_by: string | null
          id: string
          new_status: string
          old_status: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status: string
          old_status?: string | null
          reason?: string | null
        }
        Update: {
          appointment_id?: string | null
          changed_at?: string | null
          changed_by?: string | null
          id?: string
          new_status?: string
          old_status?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_status_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_status_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "appointment_status_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          appointment_number: number
          cancellation_reason: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string
          deposit_required: number | null
          ends_at: string
          final_total: number | null
          id: string
          internal_notes: string | null
          no_deposit_authorized_by: string | null
          no_deposit_reason: string | null
          quoted_total: number | null
          source: string | null
          starts_at: string
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_number?: never
          cancellation_reason?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id: string
          deposit_required?: number | null
          ends_at: string
          final_total?: number | null
          id?: string
          internal_notes?: string | null
          no_deposit_authorized_by?: string | null
          no_deposit_reason?: string | null
          quoted_total?: number | null
          source?: string | null
          starts_at: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_number?: never
          cancellation_reason?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string
          deposit_required?: number | null
          ends_at?: string
          final_total?: number | null
          id?: string
          internal_notes?: string | null
          no_deposit_authorized_by?: string | null
          no_deposit_reason?: string | null
          quoted_total?: number | null
          source?: string | null
          starts_at?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_no_deposit_authorized_by_fkey"
            columns: ["no_deposit_authorized_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string | null
          id: number
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string | null
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string | null
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string | null
          country: string | null
          created_at: string | null
          currency: string | null
          default_deposit_percent: number | null
          department: string | null
          description: string | null
          district: string | null
          id: string
          is_active: boolean | null
          name: string
          province: string | null
          settings: Json | null
          slogan: string | null
          slug: string
          timezone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          default_deposit_percent?: number | null
          department?: string | null
          description?: string | null
          district?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          province?: string | null
          settings?: Json | null
          slogan?: string | null
          slug: string
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          default_deposit_percent?: number | null
          department?: string | null
          description?: string | null
          district?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          province?: string | null
          settings?: Json | null
          slogan?: string | null
          slug?: string
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cash_movements: {
        Row: {
          amount: number | null
          cash_register_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          direction: string | null
          id: string
          movement_type: string | null
          payment_id: string | null
          refund_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          cash_register_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          direction?: string | null
          id?: string
          movement_type?: string | null
          payment_id?: string | null
          refund_id?: string | null
        }
        Update: {
          amount?: number | null
          cash_register_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          direction?: string | null
          id?: string
          movement_type?: string | null
          payment_id?: string | null
          refund_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "vw_cash_register_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "vw_payment_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_refund_id_fkey"
            columns: ["refund_id"]
            isOneToOne: false
            referencedRelation: "refunds"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_registers: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          counted_amount: number | null
          difference: number | null
          expected_amount: number | null
          id: string
          notes: string | null
          opened_at: string | null
          opened_by: string | null
          opening_amount: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          counted_amount?: number | null
          difference?: number | null
          expected_amount?: number | null
          id?: string
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          opening_amount?: number | null
          status?: string | null
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          counted_amount?: number | null
          difference?: number | null
          expected_amount?: number | null
          id?: string
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          opening_amount?: number | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_registers_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_registers_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_followups: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          id: string
          notes: string | null
          session_id: string | null
          status: string | null
          suggested_date: string | null
          suggested_service_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          session_id?: string | null
          status?: string | null
          suggested_date?: string | null
          suggested_service_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          session_id?: string | null
          status?: string | null
          suggested_date?: string | null
          suggested_service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_followups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_followups_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_followups_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_followups_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "service_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_followups_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "vw_service_history"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "customer_followups_suggested_service_id_fkey"
            columns: ["suggested_service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_notes: {
        Row: {
          author_id: string | null
          created_at: string | null
          customer_id: string
          id: string
          note: string
          visibility: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          created_at?: string | null
          customer_id: string
          id?: string
          note: string
          visibility?: string | null
        }
        Update: {
          author_id?: string | null
          created_at?: string | null
          customer_id?: string
          id?: string
          note?: string
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          birth_date: string | null
          created_at: string | null
          deleted_at: string | null
          document_number: string | null
          document_type: string | null
          email: string | null
          first_name: string
          id: string
          is_active: boolean | null
          last_name: string
          notes: string | null
          phone: string | null
          profile_id: string | null
          source: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string | null
          deleted_at?: string | null
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          first_name: string
          id?: string
          is_active?: boolean | null
          last_name: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Update: {
          birth_date?: string | null
          created_at?: string | null
          deleted_at?: string | null
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          first_name?: string
          id?: string
          is_active?: boolean | null
          last_name?: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employment_records: {
        Row: {
          agreement_notes: string | null
          commission_percent: number | null
          compensation_type: string | null
          employment_type: string
          end_date: string | null
          fixed_amount: number | null
          id: string
          specialist_id: string
          start_date: string
        }
        ComputedFields: never
        Insert: {
          agreement_notes?: string | null
          commission_percent?: number | null
          compensation_type?: string | null
          employment_type: string
          end_date?: string | null
          fixed_amount?: number | null
          id?: string
          specialist_id: string
          start_date: string
        }
        Update: {
          agreement_notes?: string | null
          commission_percent?: number | null
          compensation_type?: string | null
          employment_type?: string
          end_date?: string | null
          fixed_amount?: number | null
          id?: string
          specialist_id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "employment_records_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employment_records_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          movement_type: string | null
          product_id: string | null
          quantity: number | null
          reason: string | null
          reference_id: string | null
          reference_type: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          movement_type?: string | null
          product_id?: string | null
          quantity?: number | null
          reason?: string | null
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          movement_type?: string | null
          product_id?: string | null
          quantity?: number | null
          reason?: string | null
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          notification_type: string | null
          read_at: string | null
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          notification_type?: string | null
          read_at?: string | null
          title: string
          user_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          notification_type?: string | null
          read_at?: string | null
          title?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      package_services: {
        Row: {
          package_id: string
          quantity: number | null
          service_id: string
        }
        ComputedFields: never
        Insert: {
          package_id: string
          quantity?: number | null
          service_id: string
        }
        Update: {
          package_id?: string
          quantity?: number | null
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_services_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          price: number
          validity_days: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          price: number
          validity_days?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          price?: number
          validity_days?: number | null
        }
        Relationships: []
      }
      payment_allocations: {
        Row: {
          amount: number | null
          appointment_id: string | null
          created_at: string | null
          id: string
          payment_id: string | null
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          sale_id?: string | null
        }
        Update: {
          amount?: number | null
          appointment_id?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payment_allocations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "vw_payment_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "vw_sales_detail"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          code: string
          id: string
          is_active: boolean | null
          is_cash: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          is_active?: boolean | null
          is_cash?: boolean | null
          name: string
        }
        Update: {
          code?: string
          id?: string
          is_active?: boolean | null
          is_cash?: boolean | null
          name?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          appointment_id: string | null
          cash_register_id: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          id: string
          notes: string | null
          paid_at: string | null
          payment_method_id: string | null
          payment_number: number
          proof_url: string | null
          reference: string | null
          sale_id: string | null
          status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          appointment_id?: string | null
          cash_register_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_method_id?: string | null
          payment_number?: never
          proof_url?: string | null
          reference?: string | null
          sale_id?: string | null
          status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          cash_register_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          payment_method_id?: string | null
          payment_number?: never
          proof_url?: string | null
          reference?: string | null
          sale_id?: string | null
          status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "vw_cash_register_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "vw_sales_detail"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          code: string
          description: string | null
          id: string
          module: string
        }
        ComputedFields: never
        Insert: {
          action: string
          code: string
          description?: string | null
          id?: string
          module: string
        }
        Update: {
          action?: string
          code?: string
          description?: string | null
          id?: string
          module?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      product_request_deliveries: {
        Row: {
          delivered_at: string | null
          delivered_by: string | null
          id: string
          notes: string | null
          request_id: string | null
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          notes?: string | null
          request_id?: string | null
        }
        Update: {
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          notes?: string | null
          request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_request_deliveries_delivered_by_fkey"
            columns: ["delivered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_request_deliveries_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "product_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      product_request_items: {
        Row: {
          id: string
          product_description: string | null
          product_id: string | null
          quantity: number | null
          request_id: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_description?: string | null
          product_id?: string | null
          quantity?: number | null
          request_id?: string | null
          unit_price?: number | null
        }
        Update: {
          id?: string
          product_description?: string | null
          product_id?: string | null
          quantity?: number | null
          request_id?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_request_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_request_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_request_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "product_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      product_requests: {
        Row: {
          created_at: string | null
          customer_id: string | null
          id: string
          notes: string | null
          requested_by: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          requested_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string | null
          id?: string
          notes?: string | null
          requested_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          can_consume: boolean | null
          can_sell: boolean | null
          category_id: string | null
          cost_price: number | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          minimum_stock: number | null
          name: string
          sale_price: number | null
          sku: string | null
          stock_quantity: number | null
          unit: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          can_consume?: boolean | null
          can_sell?: boolean | null
          category_id?: string | null
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          minimum_stock?: number | null
          name: string
          sale_price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          brand?: string | null
          can_consume?: boolean | null
          can_sell?: boolean | null
          category_id?: string | null
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          minimum_stock?: number | null
          name?: string
          sale_price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          first_name: string | null
          id: string
          is_active: boolean | null
          last_name: string | null
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          first_name?: string | null
          id: string
          is_active?: boolean | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      promotion_services: {
        Row: {
          promotion_id: string
          service_id: string
        }
        ComputedFields: never
        Insert: {
          promotion_id: string
          service_id: string
        }
        Update: {
          promotion_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_services_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          description: string | null
          discount_type: string | null
          discount_value: number | null
          ends_at: string | null
          id: string
          is_active: boolean | null
          name: string
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          starts_at?: string | null
        }
        Update: {
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          starts_at?: string | null
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          id: string
          product_id: string | null
          purchase_order_id: string | null
          quantity_ordered: number | null
          quantity_received: number | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_id?: string | null
          purchase_order_id?: string | null
          quantity_ordered?: number | null
          quantity_received?: number | null
          unit_cost?: number | null
        }
        Update: {
          id?: string
          product_id?: string | null
          purchase_order_id?: string | null
          quantity_ordered?: number | null
          quantity_received?: number | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "vw_purchase_order_status"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string | null
          created_by: string | null
          expected_at: string | null
          id: string
          notes: string | null
          order_number: number
          ordered_at: string | null
          status: string | null
          supplier_id: string | null
          total_amount: number | null
          tracking_reference: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          expected_at?: string | null
          id?: string
          notes?: string | null
          order_number?: never
          ordered_at?: string | null
          status?: string | null
          supplier_id?: string | null
          total_amount?: number | null
          tracking_reference?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          expected_at?: string | null
          id?: string
          notes?: string | null
          order_number?: never
          ordered_at?: string | null
          status?: string | null
          supplier_id?: string | null
          total_amount?: number | null
          tracking_reference?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_receipt_items: {
        Row: {
          condition_notes: string | null
          id: string
          purchase_order_item_id: string | null
          quantity_received: number | null
          receipt_id: string | null
        }
        ComputedFields: never
        Insert: {
          condition_notes?: string | null
          id?: string
          purchase_order_item_id?: string | null
          quantity_received?: number | null
          receipt_id?: string | null
        }
        Update: {
          condition_notes?: string | null
          id?: string
          purchase_order_item_id?: string | null
          quantity_received?: number | null
          receipt_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_receipt_items_purchase_order_item_id_fkey"
            columns: ["purchase_order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_receipt_items_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "purchase_receipts"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_receipts: {
        Row: {
          id: string
          notes: string | null
          purchase_order_id: string | null
          received_at: string | null
          received_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          notes?: string | null
          purchase_order_id?: string | null
          received_at?: string | null
          received_by?: string | null
        }
        Update: {
          id?: string
          notes?: string | null
          purchase_order_id?: string | null
          received_at?: string | null
          received_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "vw_purchase_order_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_receipts_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number | null
          approved_by: string | null
          created_at: string | null
          id: string
          payment_id: string | null
          processed_at: string | null
          reason: string
          requested_by: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          processed_at?: string | null
          reason: string
          requested_by?: string | null
          status?: string | null
        }
        Update: {
          amount?: number | null
          approved_by?: string | null
          created_at?: string | null
          id?: string
          payment_id?: string | null
          processed_at?: string | null
          reason?: string
          requested_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "vw_payment_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          permission_id: string
          role_id: string
        }
        Update: {
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          description: string | null
          id: string
          is_system: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id?: string
          is_system?: boolean | null
          name: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
        }
        Relationships: []
      }
      sale_deliveries: {
        Row: {
          delivered_at: string | null
          delivered_by: string | null
          id: string
          notes: string | null
          sale_id: string | null
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          notes?: string | null
          sale_id?: string | null
        }
        Update: {
          delivered_at?: string | null
          delivered_by?: string | null
          id?: string
          notes?: string | null
          sale_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sale_deliveries_delivered_by_fkey"
            columns: ["delivered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_deliveries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_deliveries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "vw_sales_detail"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          discount: number | null
          id: string
          line_total: number | null
          product_id: string | null
          quantity: number | null
          sale_id: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          discount?: number | null
          id?: string
          line_total?: number | null
          product_id?: string | null
          quantity?: number | null
          sale_id?: string | null
          unit_price?: number | null
        }
        Update: {
          discount?: number | null
          id?: string
          line_total?: number | null
          product_id?: string | null
          quantity?: number | null
          sale_id?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "vw_sales_detail"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          discount: number | null
          id: string
          sale_number: number
          sold_at: string | null
          status: string | null
          subtotal: number | null
          total: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          discount?: number | null
          id?: string
          sale_number?: never
          sold_at?: string | null
          status?: string | null
          subtotal?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          discount?: number | null
          id?: string
          sale_number?: never
          sold_at?: string | null
          status?: string | null
          subtotal?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_exceptions: {
        Row: {
          created_by: string | null
          end_time: string | null
          exception_date: string
          exception_type: string | null
          id: string
          reason: string | null
          specialist_id: string | null
          start_time: string | null
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          end_time?: string | null
          exception_date: string
          exception_type?: string | null
          id?: string
          reason?: string | null
          specialist_id?: string | null
          start_time?: string | null
        }
        Update: {
          created_by?: string | null
          end_time?: string | null
          exception_date?: string
          exception_type?: string | null
          id?: string
          reason?: string | null
          specialist_id?: string | null
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "schedule_exceptions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_exceptions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_exceptions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      service_categories: {
        Row: {
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      service_sessions: {
        Row: {
          appointment_id: string | null
          appointment_service_id: string | null
          created_at: string | null
          customer_id: string
          finished_at: string | null
          id: string
          result_notes: string | null
          specialist_id: string
          started_at: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          appointment_service_id?: string | null
          created_at?: string | null
          customer_id: string
          finished_at?: string | null
          id?: string
          result_notes?: string | null
          specialist_id: string
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          appointment_service_id?: string | null
          created_at?: string | null
          customer_id?: string
          finished_at?: string | null
          id?: string
          result_notes?: string | null
          specialist_id?: string
          started_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_sessions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "service_sessions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_appointment_service_id_fkey"
            columns: ["appointment_service_id"]
            isOneToOne: false
            referencedRelation: "appointment_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      services: {
        Row: {
          base_price: number | null
          buffer_minutes: number | null
          category_id: string | null
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          pricing_type: string | null
          requires_consultation: boolean | null
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_price?: number | null
          buffer_minutes?: number | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          pricing_type?: string | null
          requires_consultation?: boolean | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          base_price?: number | null
          buffer_minutes?: number | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          pricing_type?: string | null
          requires_consultation?: boolean | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      session_notes: {
        Row: {
          author_id: string | null
          created_at: string | null
          id: string
          note: string
          note_type: string | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          created_at?: string | null
          id?: string
          note: string
          note_type?: string | null
          session_id?: string | null
        }
        Update: {
          author_id?: string | null
          created_at?: string | null
          id?: string
          note?: string
          note_type?: string | null
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "service_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "vw_service_history"
            referencedColumns: ["session_id"]
          },
        ]
      }
      session_products: {
        Row: {
          created_at: string | null
          id: string
          product_id: string | null
          quantity: number | null
          registered_by: string | null
          session_id: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity?: number | null
          registered_by?: string | null
          session_id?: string | null
          unit_cost?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity?: number | null
          registered_by?: string | null
          session_id?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "session_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_products_registered_by_fkey"
            columns: ["registered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_products_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "service_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_products_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "vw_service_history"
            referencedColumns: ["session_id"]
          },
        ]
      }
      specialist_schedules: {
        Row: {
          break_end: string | null
          break_start: string | null
          end_time: string
          id: string
          is_available: boolean | null
          specialist_id: string | null
          start_time: string
          weekday: number | null
        }
        ComputedFields: never
        Insert: {
          break_end?: string | null
          break_start?: string | null
          end_time: string
          id?: string
          is_available?: boolean | null
          specialist_id?: string | null
          start_time: string
          weekday?: number | null
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          end_time?: string
          id?: string
          is_available?: boolean | null
          specialist_id?: string | null
          start_time?: string
          weekday?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "specialist_schedules_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_schedules_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      specialist_services: {
        Row: {
          is_active: boolean | null
          service_id: string
          specialist_id: string
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean | null
          service_id: string
          specialist_id: string
        }
        Update: {
          is_active?: boolean | null
          service_id?: string
          specialist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_services_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_services_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      specialist_specialties: {
        Row: {
          specialist_id: string
          specialty_id: string
        }
        ComputedFields: never
        Insert: {
          specialist_id: string
          specialty_id: string
        }
        Update: {
          specialist_id?: string
          specialty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_specialties_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_specialties_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
          {
            foreignKeyName: "specialist_specialties_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "specialties"
            referencedColumns: ["id"]
          },
        ]
      }
      specialists: {
        Row: {
          bio: string | null
          created_at: string | null
          email: string | null
          employment_type: string
          first_name: string
          id: string
          is_active: boolean | null
          last_name: string
          phone: string | null
          profile_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          employment_type: string
          first_name: string
          id?: string
          is_active?: boolean | null
          last_name: string
          phone?: string | null
          profile_id?: string | null
          updated_at?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          employment_type?: string
          first_name?: string
          id?: string
          is_active?: boolean | null
          last_name?: string
          phone?: string | null
          profile_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "specialists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      specialties: {
        Row: {
          description: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      supplier_holidays: {
        Row: {
          description: string | null
          holiday_date: string | null
          id: string
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          holiday_date?: string | null
          id?: string
          supplier_id?: string | null
        }
        Update: {
          description?: string | null
          holiday_date?: string | null
          id?: string
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_holidays_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_working_days: {
        Row: {
          supplier_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          supplier_id: string
          weekday: number
        }
        Update: {
          supplier_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_working_days_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          contact_name: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          name: string
          notes: string | null
          phone: string | null
          tax_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          notes?: string | null
          phone?: string | null
          tax_id?: string | null
        }
        Update: {
          address?: string | null
          contact_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          notes?: string | null
          phone?: string | null
          tax_id?: string | null
        }
        Relationships: []
      }
      support_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string | null
          id: string
          is_internal: boolean | null
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          ticket_id?: string | null
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string | null
          id?: string
          is_internal?: boolean | null
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_comments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string | null
          created_at: string | null
          description: string
          id: string
          opened_by: string | null
          priority: string | null
          resolved_at: string | null
          status: string | null
          subject: string
          ticket_number: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string | null
          description: string
          id?: string
          opened_by?: string | null
          priority?: string | null
          resolved_at?: string | null
          status?: string | null
          subject: string
          ticket_number?: never
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string | null
          description?: string
          id?: string
          opened_by?: string | null
          priority?: string | null
          resolved_at?: string | null
          status?: string | null
          subject?: string
          ticket_number?: never
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string | null
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      vw_appointment_balances: {
        Row: {
          appointment_id: string | null
          appointment_number: number | null
          balance: number | null
          customer_id: string | null
          paid: number | null
          total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_appointment_calendar: {
        Row: {
          appointment_number: number | null
          customer_id: string | null
          customer_name: string | null
          ends_at: string | null
          id: string | null
          services: string | null
          source: string | null
          specialists: string | null
          starts_at: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_cash_register_summary: {
        Row: {
          cash_in: number | null
          cash_out: number | null
          closed_at: string | null
          expected_amount: number | null
          id: string | null
          opened_at: string | null
          opened_by: string | null
          opening_amount: number | null
          status: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cash_registers_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_customer_360: {
        Row: {
          appointment_count: number | null
          completed_appointments: number | null
          email: string | null
          first_name: string | null
          id: string | null
          last_appointment: string | null
          last_name: string | null
          phone: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_daily_dashboard: {
        Row: {
          appointments_today: number | null
          completed_today: number | null
          low_stock_products: number | null
          report_date: string | null
          verified_payments_today: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_payment_ledger: {
        Row: {
          amount: number | null
          appointment_id: string | null
          customer_id: string | null
          id: string | null
          paid_at: string | null
          payment_method: string | null
          payment_number: number | null
          reference: string | null
          sale_id: string | null
          status: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_balances"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "vw_appointment_calendar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "vw_sales_detail"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_purchase_order_status: {
        Row: {
          calculated_total: number | null
          expected_at: string | null
          id: string | null
          item_count: number | null
          order_number: number | null
          ordered_at: string | null
          status: string | null
          supplier_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_sales_detail: {
        Row: {
          customer_id: string | null
          discount: number | null
          id: string | null
          item_discount: number | null
          line_total: number | null
          product_id: string | null
          product_name: string | null
          quantity: number | null
          sale_item_id: string | null
          sale_number: number | null
          sold_at: string | null
          status: string | null
          subtotal: number | null
          total: number | null
          unit_price: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vw_stock_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_service_history: {
        Row: {
          customer_id: string | null
          customer_name: string | null
          finished_at: string | null
          result_notes: string | null
          service_name: string | null
          session_id: string | null
          specialist_id: string | null
          specialist_name: string | null
          started_at: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "service_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_360"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_sessions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "vw_specialist_productivity"
            referencedColumns: ["specialist_id"]
          },
        ]
      }
      vw_specialist_productivity: {
        Row: {
          completed_sessions: number | null
          first_name: string | null
          first_session: string | null
          last_name: string | null
          last_session: string | null
          specialist_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_stock_status: {
        Row: {
          cost_price: number | null
          id: string | null
          minimum_stock: number | null
          name: string | null
          sale_price: number | null
          sku: string | null
          stock_quantity: number | null
          stock_status: string | null
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          cost_price?: number | null
          id?: string | null
          minimum_stock?: number | null
          name?: string | null
          sale_price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          stock_status?: never
          unit?: string | null
        }
        Update: {
          cost_price?: number | null
          id?: string | null
          minimum_stock?: number | null
          name?: string | null
          sale_price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          stock_status?: never
          unit?: string | null
        }
        Relationships: []
      }
      vw_verified_revenue_by_day: {
        Row: {
          gross_verified_amount: number | null
          payment_count: number | null
          revenue_date: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      close_cash_register: {
        Args: { p_count: number; p_id: string }
        Returns: undefined
      }
      complete_sale: { Args: { p_sale_id: string }; Returns: undefined }
      create_appointment: {
        Args: {
          p_customer_id: string
          p_ends_at: string
          p_no_deposit_authorized?: boolean
          p_no_deposit_reason?: string
          p_services: Json
          p_source?: string
          p_starts_at: string
        }
        Returns: string
      }
      get_appointment_balance: { Args: { p_id: string }; Returns: number }
      open_cash_register: { Args: { p_amount: number }; Returns: string }
      register_inventory_movement: {
        Args: {
          p_product: string
          p_qty: number
          p_reason?: string
          p_type: string
        }
        Returns: string
      }
      set_appointment_status: {
        Args: { p_id: string; p_reason?: string; p_status: string }
        Returns: undefined
      }
      verify_payment: {
        Args: { p_approved: boolean; p_id: string; p_note?: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const