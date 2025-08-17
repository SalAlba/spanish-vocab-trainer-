// src/services/userSettingsService.js
import { supabase } from '../lib/supabase'

export const userSettingsService = {
    // Get user settings
    async getUserSettings(userId) {
        const { data, error } = await supabase
            .from('spain_user_settings')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            throw error
        }

        return data
    },

    // Create default user settings
    async createDefaultSettings(userId) {
        const defaultSettings = {
            user_id: userId,
            daily_new_cards: 10,
            daily_review_limit: 100,
            target_retention: 0.9,
            learning_steps_minutes: [1, 10, 1440], // 1min, 10min, 1day
            graduating_interval_days: 1,
            easy_interval_days: 4,
            maximum_interval_days: 365,
            show_both_directions: true,
            randomize_card_order: true,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }

        const { data, error } = await supabase
            .from('spain_user_settings')
            .insert(defaultSettings)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update user settings
    async updateUserSettings(userId, updates) {
        const { data, error } = await supabase
            .from('spain_user_settings')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('user_id', userId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Get or create user settings
    async getOrCreateUserSettings(userId) {
        let settings = await this.getUserSettings(userId)

        if (!settings) {
            settings = await this.createDefaultSettings(userId)
        }

        return settings
    }
}