// src/services/userStatsService.js
import { supabase } from '../lib/supabase'
import { studySessionsService } from './studySessionsService'
import { userCardsService } from './userCardsService'

export const userStatsService = {
    // Get user statistics
    async getUserStats(userId) {
        const { data, error } = await supabase
            .from('spain_user_stats')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            throw error
        }

        return data
    },

    // Create default user statistics
    async createDefaultStats(userId) {
        const defaultStats = {
            user_id: userId,
            total_words_learned: 0,
            current_streak_days: 0,
            longest_streak_days: 0,
            cards_new: 0,
            cards_learning: 0,
            cards_review: 0,
            cards_mastered: 0,
            overall_accuracy_rate: 0,
            total_study_time_hours: 0,
            total_reviews: 0,
            first_study_date: new Date().toISOString().split('T')[0],
            last_study_date: null
        }

        const { data, error } = await supabase
            .from('spain_user_stats')
            .insert(defaultStats)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update user statistics
    async updateUserStats(userId, updates) {
        const { data, error } = await supabase
            .from('spain_user_stats')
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

    // Get or create user statistics
    async getOrCreateUserStats(userId) {
        let stats = await this.getUserStats(userId)

        if (!stats) {
            stats = await this.createDefaultStats(userId)
        }

        // Refresh stats with current data
        return await this.refreshUserStats(userId)
    },

    // Refresh user statistics by recalculating from current data
    async refreshUserStats(userId) {
        try {
            // Get card breakdown
            const cardStats = await userCardsService.getUserCardStats(userId)

            // Get study streak
            const { currentStreak, longestStreak } = await studySessionsService.getStudyStreak(userId)

            // Get all-time study statistics
            const allTimeStats = await studySessionsService.getStudyStatistics(userId, 'year')

            // Get first and last study dates
            const sessions = await studySessionsService.getRecentSessions(userId, 1000)
            const studyDates = sessions
                .filter(s => s.cards_studied > 0)
                .map(s => s.session_date)
                .sort()

            const firstStudyDate = studyDates.length > 0 ? studyDates[0] : null
            const lastStudyDate = studyDates.length > 0 ? studyDates[studyDates.length - 1] : null

            // Calculate total words learned (cards that have been reviewed at least once)
            const { data: learnedCards, error: learnedError } = await supabase
                .from('spain_user_cards')
                .select('id')
                .eq('user_id', userId)
                .gt('total_reviews', 0)

            if (learnedError) throw learnedError

            // Calculate mastered cards (cards with high success rate and multiple reviews)
            const { data: masteredCards, error: masteredError } = await supabase
                .from('spain_user_cards')
                .select('id')
                .eq('user_id', userId)
                .gte('total_reviews', 5)
                .gte('correct_reviews', 4) // At least 80% accuracy with 5+ reviews

            if (masteredError) throw masteredError

            const updatedStats = {
                total_words_learned: learnedCards?.length || 0,
                current_streak_days: currentStreak,
                longest_streak_days: Math.max(longestStreak, currentStreak),
                cards_new: cardStats.new || 0,
                cards_learning: cardStats.learning || 0,
                cards_review: cardStats.review || 0,
                cards_mastered: masteredCards?.length || 0,
                overall_accuracy_rate: allTimeStats.averageAccuracy || 0,
                total_study_time_hours: Math.round((allTimeStats.totalTime || 0) / (1000 * 60 * 60)),
                total_reviews: allTimeStats.totalCards || 0,
                first_study_date: firstStudyDate,
                last_study_date: lastStudyDate
            }

            // Check if stats record exists
            const existingStats = await this.getUserStats(userId)

            if (existingStats) {
                return await this.updateUserStats(userId, updatedStats)
            } else {
                return await this.createDefaultStats(userId)
            }
        } catch (error) {
            console.error('Error refreshing user stats:', error)
            throw error
        }
    },

    // Get learning progress over time
    async getLearningProgress(userId, days = 30) {
        const endDate = new Date().toISOString().split('T')[0]
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

        const sessions = await studySessionsService.getStudySessions(userId, startDate, endDate)

        // Fill in missing dates with zero values
        const progress = []
        for (let i = 0; i < days; i++) {
            const date = new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000)
            const dateStr = date.toISOString().split('T')[0]

            const session = sessions.find(s => s.session_date === dateStr)

            progress.push({
                date: dateStr,
                cards_studied: session?.cards_studied || 0,
                new_cards: session?.new_cards_learned || 0,
                reviews: session?.cards_reviewed || 0,
                accuracy: session?.cards_studied > 0
                    ? (session.correct_answers / session.cards_studied)
                    : 0,
                study_time_minutes: session?.total_study_time_ms
                    ? Math.round(session.total_study_time_ms / 60000)
                    : 0
            })
        }

        return progress
    },

    // Get performance metrics
    async getPerformanceMetrics(userId) {
        const [
            weekStats,
            monthStats,
            allTimeStats,
            cardStats
        ] = await Promise.all([
            studySessionsService.getStudyStatistics(userId, 'week'),
            studySessionsService.getStudyStatistics(userId, 'month'),
            studySessionsService.getStudyStatistics(userId, 'year'),
            userCardsService.getUserCardStats(userId)
        ])

        return {
            weekly: {
                cards_studied: weekStats.totalCards,
                accuracy: Math.round(weekStats.averageAccuracy * 100),
                study_time_hours: Math.round(weekStats.totalTime / (1000 * 60 * 60) * 10) / 10,
                sessions: weekStats.sessionsCount
            },
            monthly: {
                cards_studied: monthStats.totalCards,
                accuracy: Math.round(monthStats.averageAccuracy * 100),
                study_time_hours: Math.round(monthStats.totalTime / (1000 * 60 * 60) * 10) / 10,
                sessions: monthStats.sessionsCount
            },
            allTime: {
                cards_studied: allTimeStats.totalCards,
                accuracy: Math.round(allTimeStats.averageAccuracy * 100),
                study_time_hours: Math.round(allTimeStats.totalTime / (1000 * 60 * 60) * 10) / 10,
                sessions: allTimeStats.sessionsCount,
                words_learned: cardStats.total || 0
            }
        }
    },

    // Get milestone achievements
    async getMilestones(userId) {
        const stats = await this.getOrCreateUserStats(userId)
        const milestones = []

        // Study streak milestones
        const streakMilestones = [1, 3, 7, 14, 30, 60, 100, 365]
        for (const milestone of streakMilestones) {
            if (stats.longest_streak_days >= milestone) {
                milestones.push({
                    type: 'streak',
                    title: `${milestone} Day Streak`,
                    description: `Studied for ${milestone} consecutive days`,
                    achieved: true,
                    achievedAt: stats.last_study_date
                })
            }
        }

        // Words learned milestones
        const wordMilestones = [10, 25, 50, 100, 250, 500, 1000]
        for (const milestone of wordMilestones) {
            if (stats.total_words_learned >= milestone) {
                milestones.push({
                    type: 'words',
                    title: `${milestone} Words Learned`,
                    description: `Successfully learned ${milestone} vocabulary words`,
                    achieved: true
                })
            }
        }

        // Study time milestones (in hours)
        const timeMilestones = [1, 5, 10, 25, 50, 100]
        for (const milestone of timeMilestones) {
            if (stats.total_study_time_hours >= milestone) {
                milestones.push({
                    type: 'time',
                    title: `${milestone} Hours Studied`,
                    description: `Spent ${milestone} hours learning Spanish`,
                    achieved: true
                })
            }
        }

        // Review milestones
        const reviewMilestones = [50, 100, 500, 1000, 2500, 5000]
        for (const milestone of reviewMilestones) {
            if (stats.total_reviews >= milestone) {
                milestones.push({
                    type: 'reviews',
                    title: `${milestone} Reviews`,
                    description: `Completed ${milestone} card reviews`,
                    achieved: true
                })
            }
        }

        return milestones.sort((a, b) => b.achieved - a.achieved)
    },

    // Update stats after a study session
    async updateStatsAfterSession(userId, sessionData) {
        const currentStats = await this.getOrCreateUserStats(userId)

        const updates = {
            total_reviews: currentStats.total_reviews + (sessionData.cards_studied || 0),
            total_study_time_hours: currentStats.total_study_time_hours +
                Math.round((sessionData.total_study_time_ms || 0) / (1000 * 60 * 60) * 100) / 100,
            last_study_date: new Date().toISOString().split('T')[0]
        }

        // Update overall accuracy
        if (sessionData.cards_studied > 0) {
            const sessionAccuracy = sessionData.correct_answers / sessionData.cards_studied
            const totalReviews = currentStats.total_reviews + sessionData.cards_studied
            const newAccuracy = ((currentStats.overall_accuracy_rate * currentStats.total_reviews) +
                (sessionAccuracy * sessionData.cards_studied)) / totalReviews

            updates.overall_accuracy_rate = newAccuracy
        }

        return await this.updateUserStats(userId, updates)
    }
}