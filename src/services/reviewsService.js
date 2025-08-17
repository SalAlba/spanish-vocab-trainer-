// src/services/reviewsService.js
import { supabase } from '../lib/supabase'

export const reviewsService = {
    // Create a new review record
    async createReview(reviewData) {
        const { data, error } = await supabase
            .from('spain_reviews')
            .insert({
                ...reviewData,
                reviewed_at: new Date().toISOString()
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Get review history for a card
    async getCardReviewHistory(userCardId, limit = 50) {
        const { data, error } = await supabase
            .from('spain_reviews')
            .select('*')
            .eq('user_card_id', userCardId)
            .order('reviewed_at', { ascending: false })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get user's review statistics for a time period
    async getUserReviewStats(userId, startDate, endDate) {
        const { data, error } = await supabase
            .from('spain_reviews')
            .select(`
        quality,
        was_correct,
        response_time_ms,
        reviewed_at,
        user_card:spain_user_cards!inner(user_id)
      `)
            .eq('spain_user_cards.user_id', userId)
            .gte('reviewed_at', startDate)
            .lte('reviewed_at', endDate)

        if (error) throw error
        return data
    },

    // Get recent review activity
    async getRecentReviews(userId, limit = 10) {
        const { data, error } = await supabase
            .from('spain_reviews')
            .select(`
        *,
        user_card:spain_user_cards!inner(
          card_direction,
          vocabulary:spain_vocabulary(spanish_word, english_translation)
        )
      `)
            .eq('spain_user_cards.user_id', userId)
            .order('reviewed_at', { ascending: false })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Bulk create reviews (for session completion)
    async createReviews(reviewsArray) {
        const reviewsWithTimestamp = reviewsArray.map(review => ({
            ...review,
            reviewed_at: new Date().toISOString()
        }))

        const { data, error } = await supabase
            .from('spain_reviews')
            .insert(reviewsWithTimestamp)
            .select()

        if (error) throw error
        return data
    }
}