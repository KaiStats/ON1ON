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
      user_profiles: {
        Row: {
          id: string
          email: string
          truck_name: string
          phone_number: string | null
          created_at: string
          updated_at: string
          truck_photo_url: string | null
          menu_photo_url: string | null
          interior_photo_url: string | null
          monthly_revenue: number | null
          pain_point: string | null
          city_id: string | null
          location_details: Json | null
          has_uploaded_photos: boolean
          has_connected_data: boolean
          has_set_goals: boolean
          onboarding_complete: boolean
          last_login_at: string | null
          onboarding_completed_at: string | null
          has_sample_data: boolean
          sample_data_generated_at: string | null
          onboarding_completed: boolean
          tutorial_completed: boolean
          first_win_completed: boolean
          tutorial_skipped: boolean
          onboarding_started_at: string | null
          operating_days_per_month: number
        }
        Insert: {
          id: string
          email: string
          truck_name: string
          phone_number?: string | null
          created_at?: string
          updated_at?: string
          truck_photo_url?: string | null
          menu_photo_url?: string | null
          interior_photo_url?: string | null
          monthly_revenue?: number | null
          pain_point?: string | null
          city_id?: string | null
          location_details?: Json | null
          has_uploaded_photos?: boolean
          has_connected_data?: boolean
          has_set_goals?: boolean
          onboarding_complete?: boolean
          last_login_at?: string | null
          onboarding_completed_at?: string | null
          has_sample_data?: boolean
          sample_data_generated_at?: string | null
          onboarding_completed?: boolean
          tutorial_completed?: boolean
          first_win_completed?: boolean
          tutorial_skipped?: boolean
          onboarding_started_at?: string | null
          operating_days_per_month?: number
        }
        Update: {
          id?: string
          email?: string
          truck_name?: string
          phone_number?: string | null
          created_at?: string
          updated_at?: string
          truck_photo_url?: string | null
          menu_photo_url?: string | null
          interior_photo_url?: string | null
          monthly_revenue?: number | null
          pain_point?: string | null
          city_id?: string | null
          location_details?: Json | null
          has_uploaded_photos?: boolean
          has_connected_data?: boolean
          has_set_goals?: boolean
          onboarding_complete?: boolean
          last_login_at?: string | null
          onboarding_completed_at?: string | null
          has_sample_data?: boolean
          sample_data_generated_at?: string | null
          onboarding_completed?: boolean
          tutorial_completed?: boolean
          first_win_completed?: boolean
          tutorial_skipped?: boolean
          onboarding_started_at?: string | null
          operating_days_per_month?: number
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          tier: string
          status: string
          billing_cycle: string
          current_period_start: string
          current_period_end: string
          cancel_at_period_end: boolean
          stripe_subscription_id: string | null
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tier: string
          status?: string
          billing_cycle: string
          current_period_start: string
          current_period_end: string
          cancel_at_period_end?: boolean
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tier?: string
          status?: string
          billing_cycle?: string
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      revenue_scans: {
        Row: {
          id: string
          user_id: string
          subscription_id: string | null
          scan_date: string
          location: string | null
          photo_url: string | null
          violations_found: Json | null
          revenue_at_risk: number | null
          recommendations: Json | null
          status: string
          city_id: string | null
          weather_data: Json | null
          event_data: Json | null
          market_intel: Json | null
          ai_confidence_score: number | null
          created_at: string
          updated_at: string
          menu_photo_url: string | null
          interior_photo_url: string | null
          exterior_photo_url: string | null
          scan_status: string
          scan_results: Json | null
          leaks: Json | null
          total_annual_loss: number | null
          efficiency_score: number | null
          completed_at: string | null
          error_message: string | null
          email_sent: boolean
          email_sent_at: string | null
          ai_analysis: Json | null
          revenue_opportunities: Json | null
        }
        Insert: {
          id?: string
          user_id: string
          subscription_id?: string | null
          scan_date?: string
          location?: string | null
          photo_url?: string | null
          violations_found?: Json | null
          revenue_at_risk?: number | null
          recommendations?: Json | null
          status?: string
          city_id?: string | null
          weather_data?: Json | null
          event_data?: Json | null
          market_intel?: Json | null
          ai_confidence_score?: number | null
          created_at?: string
          updated_at?: string
          menu_photo_url?: string | null
          interior_photo_url?: string | null
          exterior_photo_url?: string | null
          scan_status?: string
          scan_results?: Json | null
          leaks?: Json | null
          total_annual_loss?: number | null
          efficiency_score?: number | null
          completed_at?: string | null
          error_message?: string | null
          email_sent?: boolean
          email_sent_at?: string | null
          ai_analysis?: Json | null
          revenue_opportunities?: Json | null
        }
        Update: {
          id?: string
          user_id?: string
          subscription_id?: string | null
          scan_date?: string
          location?: string | null
          photo_url?: string | null
          violations_found?: Json | null
          revenue_at_risk?: number | null
          recommendations?: Json | null
          status?: string
          city_id?: string | null
          weather_data?: Json | null
          event_data?: Json | null
          market_intel?: Json | null
          ai_confidence_score?: number | null
          created_at?: string
          updated_at?: string
          menu_photo_url?: string | null
          interior_photo_url?: string | null
          exterior_photo_url?: string | null
          scan_status?: string
          scan_results?: Json | null
          leaks?: Json | null
          total_annual_loss?: number | null
          efficiency_score?: number | null
          completed_at?: string | null
          error_message?: string | null
          email_sent?: boolean
          email_sent_at?: string | null
          ai_analysis?: Json | null
          revenue_opportunities?: Json | null
        }
      }
      ai_revenue_alerts: {
        Row: {
          id: string
          user_id: string
          alert_type: string
          priority: string
          title: string
          description: string
          action_items: Json | null
          estimated_impact: number | null
          expires_at: string | null
          status: string
          city_id: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          alert_type: string
          priority: string
          title: string
          description: string
          action_items?: Json | null
          estimated_impact?: number | null
          expires_at?: string | null
          status?: string
          city_id?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          alert_type?: string
          priority?: string
          title?: string
          description?: string
          action_items?: Json | null
          estimated_impact?: number | null
          expires_at?: string | null
          status?: string
          city_id?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      pricing_tiers: {
        Row: {
          id: string
          name: string
          display_name: string
          description: string
          price_monthly: number
          price_yearly: number
          stripe_monthly_price_id: string
          stripe_yearly_price_id: string
          features: Json
          scan_limit: number | null
          alert_limit: number | null
          support_level: string
          is_popular: boolean
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          display_name: string
          description: string
          price_monthly: number
          price_yearly: number
          stripe_monthly_price_id: string
          stripe_yearly_price_id: string
          features?: Json
          scan_limit?: number | null
          alert_limit?: number | null
          support_level?: string
          is_popular?: boolean
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          display_name?: string
          description?: string
          price_monthly?: number
          price_yearly?: number
          stripe_monthly_price_id?: string
          stripe_yearly_price_id?: string
          features?: Json
          scan_limit?: number | null
          alert_limit?: number | null
          support_level?: string
          is_popular?: boolean
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      permit_predictions: {
        Row: {
          id: string
          user_id: string
          subscription_id: string | null
          prediction_id: string
          location: string
          permit_type: string
          predicted_approval: boolean
          confidence_score: number
          estimated_wait_days: number | null
          requirements: Json | null
          ai_reasoning: string | null
          market_factors: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subscription_id?: string | null
          prediction_id?: string
          location: string
          permit_type: string
          predicted_approval: boolean
          confidence_score: number
          estimated_wait_days?: number | null
          requirements?: Json | null
          ai_reasoning?: string | null
          market_factors?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subscription_id?: string | null
          prediction_id?: string
          location?: string
          permit_type?: string
          predicted_approval?: boolean
          confidence_score?: number
          estimated_wait_days?: number | null
          requirements?: Json | null
          ai_reasoning?: string | null
          market_factors?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      stripe_customers: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string
          email: string
          name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id: string
          email: string
          name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string
          email?: string
          name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      stripe_subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_subscription_id: string
          stripe_customer_id: string
          status: string
          price_id: string
          quantity: number
          cancel_at_period_end: boolean
          current_period_start: string
          current_period_end: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_subscription_id: string
          stripe_customer_id: string
          status: string
          price_id: string
          quantity?: number
          cancel_at_period_end?: boolean
          current_period_start: string
          current_period_end: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_subscription_id?: string
          stripe_customer_id?: string
          status?: string
          price_id?: string
          quantity?: number
          cancel_at_period_end?: boolean
          current_period_start?: string
          current_period_end?: string
          created_at?: string
          updated_at?: string
        }
      }
      cities: {
        Row: {
          id: string
          name: string
          state: string
          country: string
          slug: string
          is_active: boolean
          permit_requirements: Json | null
          local_regulations: Json | null
          market_data: Json | null
          data_sources: Json | null
          timezone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          state: string
          country?: string
          slug: string
          is_active?: boolean
          permit_requirements?: Json | null
          local_regulations?: Json | null
          market_data?: Json | null
          data_sources?: Json | null
          timezone?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          state?: string
          country?: string
          slug?: string
          is_active?: boolean
          permit_requirements?: Json | null
          local_regulations?: Json | null
          market_data?: Json | null
          data_sources?: Json | null
          timezone?: string
          created_at?: string
          updated_at?: string
        }
      }
      autopilot_settings: {
        Row: {
          id: string
          user_id: string
          enabled: boolean
          auto_apply_recommendations: boolean
          risk_tolerance: string
          notification_preferences: Json | null
          excluded_recommendation_types: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          enabled?: boolean
          auto_apply_recommendations?: boolean
          risk_tolerance?: string
          notification_preferences?: Json | null
          excluded_recommendation_types?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          enabled?: boolean
          auto_apply_recommendations?: boolean
          risk_tolerance?: string
          notification_preferences?: Json | null
          excluded_recommendation_types?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      demo_bookings: {
        Row: {
          id: string
          user_id: string | null
          email: string
          full_name: string
          business_name: string | null
          phone: string | null
          scheduled_at: string | null
          status: string
          calendly_event_id: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          email: string
          full_name: string
          business_name?: string | null
          phone?: string | null
          scheduled_at?: string | null
          status?: string
          calendly_event_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          email?: string
          full_name?: string
          business_name?: string | null
          phone?: string | null
          scheduled_at?: string | null
          status?: string
          calendly_event_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      quick_wins: {
        Row: {
          id: string
          category: string
          title: string
          description: string
          action_items: Json
          expected_monthly_revenue: number
          difficulty: string
          time_to_implement: string
          display_order: number
          icon: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          category: string
          title: string
          description: string
          action_items?: Json
          expected_monthly_revenue?: number
          difficulty?: string
          time_to_implement?: string
          display_order?: number
          icon?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          category?: string
          title?: string
          description?: string
          action_items?: Json
          expected_monthly_revenue?: number
          difficulty?: string
          time_to_implement?: string
          display_order?: number
          icon?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      violation_types: {
        Row: {
          id: string
          code: string
          title: string
          description: string
          category: string
          severity: string
          fine_range_min: number | null
          fine_range_max: number | null
          revenue_impact_multiplier: number
          common_scenarios: Json | null
          prevention_tips: Json | null
          city_specific_notes: Json | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code: string
          title: string
          description: string
          category: string
          severity?: string
          fine_range_min?: number | null
          fine_range_max?: number | null
          revenue_impact_multiplier?: number
          common_scenarios?: Json | null
          prevention_tips?: Json | null
          city_specific_notes?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code?: string
          title?: string
          description?: string
          category?: string
          severity?: string
          fine_range_min?: number | null
          fine_range_max?: number | null
          revenue_impact_multiplier?: number
          common_scenarios?: Json | null
          prevention_tips?: Json | null
          city_specific_notes?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      sms_preferences: {
        Row: {
          id: string
          user_id: string
          phone_number: string | null
          phone_verified: boolean
          verification_code: string | null
          verification_expires_at: string | null
          verification_attempts: number
          sms_enabled: boolean
          quiet_hours_start: string
          quiet_hours_end: string
          alert_types_enabled: Json
          max_daily_sms: number
          daily_sms_count: number
          daily_sms_reset_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          phone_number?: string | null
          phone_verified?: boolean
          verification_code?: string | null
          verification_expires_at?: string | null
          verification_attempts?: number
          sms_enabled?: boolean
          quiet_hours_start?: string
          quiet_hours_end?: string
          alert_types_enabled?: Json
          max_daily_sms?: number
          daily_sms_count?: number
          daily_sms_reset_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          phone_number?: string | null
          phone_verified?: boolean
          verification_code?: string | null
          verification_expires_at?: string | null
          verification_attempts?: number
          sms_enabled?: boolean
          quiet_hours_start?: string
          quiet_hours_end?: string
          alert_types_enabled?: Json
          max_daily_sms?: number
          daily_sms_count?: number
          daily_sms_reset_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      sms_messages: {
        Row: {
          id: string
          user_id: string
          phone_number: string
          direction: string
          message_body: string
          twilio_sid: string | null
          status: string
          alert_id: string | null
          error_message: string | null
          error_code: string | null
          sent_at: string
          delivered_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          phone_number: string
          direction: string
          message_body: string
          twilio_sid?: string | null
          status?: string
          alert_id?: string | null
          error_message?: string | null
          error_code?: string | null
          sent_at?: string
          delivered_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          phone_number?: string
          direction?: string
          message_body?: string
          twilio_sid?: string | null
          status?: string
          alert_id?: string | null
          error_message?: string | null
          error_code?: string | null
          sent_at?: string
          delivered_at?: string | null
          created_at?: string
        }
      }
      referral_codes: {
        Row: {
          id: string
          user_id: string
          code: string
          discount_percent: number
          referrer_reward_percent: number
          max_uses: number | null
          current_uses: number
          expires_at: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          code: string
          discount_percent?: number
          referrer_reward_percent?: number
          max_uses?: number | null
          current_uses?: number
          expires_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          code?: string
          discount_percent?: number
          referrer_reward_percent?: number
          max_uses?: number | null
          current_uses?: number
          expires_at?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      chat_inquiries: {
        Row: {
          id: string
          user_id: string | null
          email: string
          message: string
          status: string
          response: string | null
          responded_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          email: string
          message: string
          status?: string
          response?: string | null
          responded_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          email?: string
          message?: string
          status?: string
          response?: string | null
          responded_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_quick_wins: {
        Row: {
          id: string
          user_id: string
          quick_win_id: string
          status: string
          started_at: string | null
          completed_at: string | null
          actual_monthly_revenue: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quick_win_id: string
          status?: string
          started_at?: string | null
          completed_at?: string | null
          actual_monthly_revenue?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quick_win_id?: string
          status?: string
          started_at?: string | null
          completed_at?: string | null
          actual_monthly_revenue?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      implemented_recommendations: {
        Row: {
          id: string
          user_id: string
          alert_id: string | null
          recommendation_type: string
          recommendation_title: string
          expected_monthly_impact: number
          implemented_date: string
          baseline_revenue: number
          validation_started_at: string | null
          validation_status: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          alert_id?: string | null
          recommendation_type: string
          recommendation_title: string
          expected_monthly_impact?: number
          implemented_date?: string
          baseline_revenue?: number
          validation_started_at?: string | null
          validation_status?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          alert_id?: string | null
          recommendation_type?: string
          recommendation_title?: string
          expected_monthly_impact?: number
          implemented_date?: string
          baseline_revenue?: number
          validation_started_at?: string | null
          validation_status?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      revenue_tracking: {
        Row: {
          id: string
          user_id: string
          implemented_recommendation_id: string | null
          tracking_date: string
          daily_revenue: number
          items_sold: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          implemented_recommendation_id?: string | null
          tracking_date?: string
          daily_revenue?: number
          items_sold?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          implemented_recommendation_id?: string | null
          tracking_date?: string
          daily_revenue?: number
          items_sold?: Json | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_receive_sms: {
        Args: {
          p_user_id: string
          p_alert_type: string
        }
        Returns: boolean
      }
      reset_daily_sms_count: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
      get_user_quick_wins: {
        Args: {
          p_user_id: string
        }
        Returns: any[]
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
