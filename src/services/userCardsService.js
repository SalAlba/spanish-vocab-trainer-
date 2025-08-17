// src/services/userCardsService.js
import { supabase } from '../lib/supabase'
import { CARD_STATES, CARD_DIRECTIONS } from '../constants/cardStates'

export const userCardsService = {
    // Get cards due for review
    async getCardsForReview(userId, limit = 50) {
        const now = new Date().toISOString()

        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .in('card_state', [CARD_STATES.LEARNING, CARD_STATES.REVIEW, CARD_STATES.RELEARNING])
            .lte('next_review_date', now)
            .order('next_review_date', { ascending: true })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get new cards for learning
    async getNewCardsForLearning(userId, limit = 10) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .eq('card_state', CARD_STATES.NEW)
            .order('created_at', { ascending: true })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Create new user cards for vocabulary
    async createUserCards(userId, vocabularyIds, showBothDirections = true) {
        const cards = []

        for (const vocabId of vocabularyIds) {
            // Always create Spanish to English card
            cards.push({
                user_id: userId,
                vocabulary_id: vocabId,
                card_direction: CARD_DIRECTIONS.ES_TO_EN,
                next_review_date: new Date().toISOString()
            })

            // Optionally create English to Spanish card
            if (showBothDirections) {
                cards.push({
                    user_id: userId,
                    vocabulary_id: vocabId,
                    card_direction: CARD_DIRECTIONS.EN_TO_ES,
                    next_review_date: new Date().toISOString()
                })
            }
        }

        const { data, error } = await supabase
            .from('spain_user_cards')
            .insert(cards)
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)

        if (error) throw error
        return data
    },

    // Update card after review
    async updateCardAfterReview(cardId, updates) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('id', cardId)
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .single()

        if (error) throw error
        return data
    },

    // Get user's card statistics
    async getUserCardStats(userId) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select('card_state')
            .eq('user_id', userId)

        if (error) throw error

        const stats = {
            new: 0,
            learning: 0,
            review: 0,
            relearning: 0,
            total: data.length
        }

        data.forEach(card => {
            stats[card.card_state] = (stats[card.card_state] || 0) + 1
        })

        return stats
    },

    // Get today's study statistics
    async getTodayStats(userId) {
        const today = new Date().toISOString().split('T')[0]

        const { data, error } = await supabase
            .from('spain_study_sessions')
            .select('*')
            .eq('user_id', userId)
            .eq('session_date', today)
            .single()

        if (error && error.code !== 'PGRST116') {
            throw error
        }

        // Also get cards due today
        const now = new Date().toISOString()
        const { data: dueCards, error: dueError } = await supabase
            .from('spain_user_cards')
            .select('id')
            .eq('user_id', userId)
            .in('card_state', [CARD_STATES.LEARNING, CARD_STATES.REVIEW, CARD_STATES.RELEARNING])
            .lte('next_review_date', now)

        if (dueError) throw dueError

        return {
            ...data,
            due_cards: dueCards?.length || 0,
            accuracy_rate: data?.correct_answers && data?.cards_studied
                ? data.correct_answers / data.cards_studied
                : 0,
            study_time_minutes: data?.total_study_time_ms
                ? Math.round(data.total_study_time_ms / 60000)
                : 0
        }
    },

    // Check if user has cards for vocabulary
    async hasCardsForVocabulary(userId, vocabularyIds) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select('vocabulary_id')
            .eq('user_id', userId)
            .in('vocabulary_id', vocabularyIds)

        if (error) throw error

        const existingVocabIds = data.map(card => card.vocabulary_id)
        return vocabularyIds.filter(id => !existingVocabIds.includes(id))
    }
}