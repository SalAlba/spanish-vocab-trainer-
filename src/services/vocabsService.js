// src/services/vocabsService.js
import { supabase } from '../lib/supabase'

export const vocabsService = {
    // Get all user's vocabulary with full details
    async getUserVocabulary(userId) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
    },

    // Get vocabulary statistics for the user
    async getVocabularyStats(userId) {
        const { data: cards, error } = await supabase
            .from('spain_user_cards')
            .select('*')
            .eq('user_id', userId)

        if (error) throw error

        const now = new Date()
        const today = now.toISOString().split('T')[0]

        const stats = {
            total_words: cards.length,
            due_today: 0,
            avg_accuracy: 0,
            avg_memory_strength: 0,
            mastered_count: 0,
            avg_interval: 0
        }

        if (cards.length === 0) return stats

        let totalAccuracy = 0
        let totalMemoryStrength = 0
        let totalInterval = 0
        let cardsWithReviews = 0

        cards.forEach(card => {
            // Count due today
            const nextReview = new Date(card.next_review_date)
            if (nextReview <= now && card.card_state !== 'new') {
                stats.due_today++
            }

            // Calculate accuracy
            if (card.total_reviews > 0) {
                const accuracy = card.correct_reviews / card.total_reviews
                totalAccuracy += accuracy
                cardsWithReviews++
            }

            // Calculate memory strength
            const memoryStrength = this.calculateMemoryStrength(card)
            totalMemoryStrength += memoryStrength

            // Count mastered (high memory strength)
            if (memoryStrength >= 80) {
                stats.mastered_count++
            }

            // Average interval
            totalInterval += card.interval_days || 0
        })

        stats.avg_accuracy = cardsWithReviews > 0 ? totalAccuracy / cardsWithReviews : 0
        stats.avg_memory_strength = totalMemoryStrength / cards.length
        stats.avg_interval = totalInterval / cards.length

        return stats
    },

    // Calculate memory strength percentage
    calculateMemoryStrength(card) {
        const { total_reviews, correct_reviews, interval_days, card_state } = card

        if (card_state === 'new') return 0

        const accuracy = total_reviews > 0 ? correct_reviews / total_reviews : 0

        // Base strength on accuracy and interval
        let strength = accuracy * 60 // 60% from accuracy

        // Add bonus for longer intervals (indicates stronger memory)
        if (interval_days >= 30) {
            strength += 40
        } else if (interval_days >= 7) {
            strength += 30
        } else if (interval_days >= 3) {
            strength += 20
        } else if (interval_days >= 1) {
            strength += 10
        }

        // Cap at 100%
        return Math.min(100, Math.round(strength))
    },

    // Reset a card's progress
    async resetCard(cardId) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .update({
                card_state: 'new',
                ease_factor: 2.5,
                interval_days: 1,
                repetitions: 0,
                learning_step: 0,
                next_review_date: new Date().toISOString(),
                last_reviewed_at: null,
                graduated_at: null,
                total_reviews: 0,
                correct_reviews: 0,
                lapse_count: 0,
                streak_count: 0,
                updated_at: new Date().toISOString()
            })
            .eq('id', cardId)
            .select()

        if (error) throw error
        return data
    },

    // Get vocabulary by search term
    async searchVocabulary(userId, searchTerm) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .or(`vocabulary.spanish_word.ilike.%${searchTerm}%,vocabulary.english_translation.ilike.%${searchTerm}%`)
            .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
    },

    // Get overdue cards
    async getOverdueCards(userId) {
        const now = new Date().toISOString()

        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .lt('next_review_date', now)
            .neq('card_state', 'new')
            .order('next_review_date', { ascending: true })

        if (error) throw error
        return data || []
    },

    // Get cards by state
    async getCardsByState(userId, cardState) {
        const { data, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .eq('card_state', cardState)
            .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
    },

    // Get learning progress over time
    async getLearningProgress(userId, days = 30) {
        const endDate = new Date()
        const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000)

        const { data, error } = await supabase
            .from('spain_reviews')
            .select(`
        reviewed_at,
        was_correct,
        user_card:spain_user_cards!inner(user_id)
      `)
            .eq('spain_user_cards.user_id', userId)
            .gte('reviewed_at', startDate.toISOString())
            .lte('reviewed_at', endDate.toISOString())
            .order('reviewed_at', { ascending: true })

        if (error) throw error

        // Group by date
        const progressByDate = {}
        data.forEach(review => {
            const date = review.reviewed_at.split('T')[0]
            if (!progressByDate[date]) {
                progressByDate[date] = { total: 0, correct: 0 }
            }
            progressByDate[date].total++
            if (review.was_correct) {
                progressByDate[date].correct++
            }
        })

        // Fill in missing dates
        const progress = []
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
            const dateStr = date.toISOString().split('T')[0]
            const dayData = progressByDate[dateStr] || { total: 0, correct: 0 }

            progress.push({
                date: dateStr,
                reviews: dayData.total,
                accuracy: dayData.total > 0 ? dayData.correct / dayData.total : 0
            })
        }

        return progress
    }
}