// src/services/practiceService.js
import { supabase } from '../lib/supabase'

export const practiceService = {
    // Get statistics about available cards for practice
    async getAvailableCardsStats(userId) {
        const now = new Date().toISOString()
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()

        // Get all user cards with vocabulary info
        const { data: allCards, error } = await supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
            .neq('card_state', 'new') // Exclude new cards

        if (error) {
            console.error('Database error:', error)
            throw error
        }

        const stats = {
            total_cards: allCards.length,
            struggling_cards: 0,
            upcoming_cards: 0,
            recent_cards: 0
        }

        allCards.forEach(card => {
            // Count struggling cards (low accuracy or recent lapses)
            const accuracy = card.total_reviews > 0 ? card.correct_reviews / card.total_reviews : 0
            if (accuracy < 0.7 || card.lapse_count > 0) {
                stats.struggling_cards++
            }

            // Count upcoming cards (due within 3 days)
            const nextReview = new Date(card.next_review_date)
            if (nextReview > new Date(now) && nextReview <= new Date(threeDaysFromNow)) {
                stats.upcoming_cards++
            }

            // Count recently learned cards (created in last week)
            if (card.created_at >= oneWeekAgo) {
                stats.recent_cards++
            }
        })

        return stats
    },

    // Get practice cards based on settings
    async getPracticeCards(userId, settings) {
        let query = supabase
            .from('spain_user_cards')
            .select(`
        *,
        vocabulary:spain_vocabulary(*)
      `)
            .eq('user_id', userId)
        // TODO ... I commented this filter ...
        // .neq('card_state', 'new') // Don't include new cards in practice

        // Apply filters based on mode
        switch (settings.mode) {
            case 'struggling':
                // Get cards with low accuracy or recent lapses
                query = query.or('correct_reviews.lt.total_reviews,lapse_count.gt.0')
                break

            case 'upcoming':
                // Get cards due in next few days
                const threeDaysFromNow = new Date(Date.now() + (settings.daysAhead || 3) * 24 * 60 * 60 * 1000).toISOString()
                const now = new Date().toISOString()
                query = query
                    .gt('next_review_date', now)
                    .lte('next_review_date', threeDaysFromNow)
                break

            case 'recent':
                // Get recently learned cards
                const daysBack = settings.daysBack || 7
                const pastDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString()
                query = query.gte('created_at', pastDate)
                break

            case 'custom':
                // Apply custom filters
                if (settings.cardStates && settings.cardStates.length > 0) {
                    query = query.in('card_state', settings.cardStates)
                }
                if (settings.difficulties && settings.difficulties.length > 0) {
                    // This requires a join, so we'll filter after fetching
                }
                if (settings.maxAccuracy) {
                    // Filter by accuracy - we'll do this after fetching since it requires calculation
                }
                break

            case 'quick':
            case 'random':
            default:
                // No additional filters for quick/random practice
                break
        }

        const { data: cards, error } = await query.limit(1000) // Get more than needed for filtering

        if (error) throw error

        let filteredCards = cards

        // Apply post-fetch filters for custom mode
        if (settings.mode === 'custom') {
            if (settings.difficulties && settings.difficulties.length > 0) {
                filteredCards = filteredCards.filter(card =>
                    settings.difficulties.includes(card.vocabulary.difficulty_level)
                )
            }

            if (settings.maxAccuracy) {
                filteredCards = filteredCards.filter(card => {
                    const accuracy = card.total_reviews > 0 ? card.correct_reviews / card.total_reviews : 0
                    return accuracy <= settings.maxAccuracy
                })
            }
        }

        // Apply struggling filter post-fetch
        if (settings.mode === 'struggling') {
            filteredCards = filteredCards.filter(card => {
                const accuracy = card.total_reviews > 0 ? card.correct_reviews / card.total_reviews : 0
                return accuracy < 0.7 || card.lapse_count > 0
            })
        }

        // Randomize if requested
        if (settings.randomize || ['quick', 'random'].includes(settings.mode)) {
            filteredCards = this.shuffleArray(filteredCards)
        }

        // Limit to session length
        const sessionLength = settings.sessionLength || 20

        console.log('Final filtered cards:', filteredCards.length)
        return filteredCards.slice(0, sessionLength)
    },

    // Record practice session results
    async recordPracticeSession(userId, sessionData) {
        // For now, just log the practice session
        // Could extend to store practice sessions in a separate table
        console.log('Practice session completed:', {
            userId,
            mode: sessionData.mode,
            cardsStudied: sessionData.cardsStudied,
            accuracy: sessionData.accuracy,
            totalTime: sessionData.totalTime,
            srsImpact: sessionData.srsImpact
        })

        // If srsImpact is not 'practice_only', we could update cards here
        if (sessionData.srsImpact === 'light_tracking') {
            // Could update accuracy tracking without affecting review schedule
        } else if (sessionData.srsImpact === 'full_review') {
            // Could process as regular reviews
        }

        return { success: true }
    },

    // Get practice history/stats
    async getPracticeStats(userId, days = 30) {
        // This would require a practice_sessions table to implement fully
        // For now, return mock data
        return {
            totalPracticeSessions: 0,
            totalCardspracticed: 0,
            averageAccuracy: 0,
            totalPracticeTime: 0
        }
    },

    // Utility function to shuffle array
    shuffleArray(array) {
        const shuffled = [...array]
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
                ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
        }
        return shuffled
    }
}