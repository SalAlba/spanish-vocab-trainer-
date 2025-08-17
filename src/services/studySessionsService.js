// src/services/studySessionsService.js
import { supabase } from '../lib/supabase'

export const studySessionsService = {
    // Create a new study session
    async createStudySession(userId, sessionData) {
        const { data, error } = await supabase
            .from('spain_study_sessions')
            .insert({
                user_id: userId,
                ...sessionData,
                started_at: new Date().toISOString()
            })
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update an existing study session
    async updateStudySession(sessionId, updates) {
        const { data, error } = await supabase
            .from('spain_study_sessions')
            .update(updates)
            .eq('id', sessionId)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Get today's study session
    async getTodaySession(userId) {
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

        return data
    },

    // Get or create today's study session
    async getOrCreateTodaySession(userId) {
        let session = await this.getTodaySession(userId)

        if (!session) {
            session = await this.createStudySession(userId, {
                session_date: new Date().toISOString().split('T')[0],
                cards_studied: 0,
                new_cards_learned: 0,
                cards_reviewed: 0,
                correct_answers: 0,
                total_study_time_ms: 0
            })
        }

        return session
    },

    // Get study sessions for a date range
    async getStudySessions(userId, startDate, endDate, limit = 30) {
        const { data, error } = await supabase
            .from('spain_study_sessions')
            .select('*')
            .eq('user_id', userId)
            .gte('session_date', startDate)
            .lte('session_date', endDate)
            .order('session_date', { ascending: false })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get recent study sessions
    async getRecentSessions(userId, limit = 7) {
        const { data, error } = await supabase
            .from('spain_study_sessions')
            .select('*')
            .eq('user_id', userId)
            .order('session_date', { ascending: false })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get study streak information
    async getStudyStreak(userId) {
        const { data, error } = await supabase
            .from('spain_study_sessions')
            .select('session_date, cards_studied')
            .eq('user_id', userId)
            .gt('cards_studied', 0)
            .order('session_date', { ascending: false })
            .limit(365) // Get last year of data

        if (error) throw error

        if (data.length === 0) {
            return { currentStreak: 0, longestStreak: 0 }
        }

        // Calculate current streak
        let currentStreak = 0
        const today = new Date().toISOString().split('T')[0]
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

        // Check if user studied today or yesterday
        const hasStudiedToday = data.some(session => session.session_date === today)
        const hasStudiedYesterday = data.some(session => session.session_date === yesterday)

        if (hasStudiedToday || hasStudiedYesterday) {
            const dates = data.map(session => session.session_date).sort((a, b) => b.localeCompare(a))

            let checkDate = hasStudiedToday ? today : yesterday
            for (const sessionDate of dates) {
                if (sessionDate === checkDate) {
                    currentStreak++
                    // Move to previous day
                    const prevDate = new Date(checkDate)
                    prevDate.setDate(prevDate.getDate() - 1)
                    checkDate = prevDate.toISOString().split('T')[0]
                } else {
                    break
                }
            }
        }

        // Calculate longest streak
        let longestStreak = 0
        let tempStreak = 0
        let lastDate = null

        for (const session of data.reverse()) {
            const sessionDate = new Date(session.session_date)

            if (lastDate === null) {
                tempStreak = 1
            } else {
                const dayDiff = Math.round((sessionDate - lastDate) / (1000 * 60 * 60 * 24))
                if (dayDiff === 1) {
                    tempStreak++
                } else {
                    longestStreak = Math.max(longestStreak, tempStreak)
                    tempStreak = 1
                }
            }

            lastDate = sessionDate
        }

        longestStreak = Math.max(longestStreak, tempStreak)

        return { currentStreak, longestStreak }
    },

    // Get weekly/monthly statistics
    async getStudyStatistics(userId, period = 'week') {
        const now = new Date()
        let startDate

        if (period === 'week') {
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        } else if (period === 'month') {
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        } else {
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        }

        const sessions = await this.getStudySessions(
            userId,
            startDate.toISOString().split('T')[0],
            now.toISOString().split('T')[0]
        )

        const stats = sessions.reduce((acc, session) => {
            acc.totalCards += session.cards_studied || 0
            acc.totalNewCards += session.new_cards_learned || 0
            acc.totalReviews += session.cards_reviewed || 0
            acc.totalCorrect += session.correct_answers || 0
            acc.totalTime += session.total_study_time_ms || 0
            acc.sessionsCount += 1
            return acc
        }, {
            totalCards: 0,
            totalNewCards: 0,
            totalReviews: 0,
            totalCorrect: 0,
            totalTime: 0,
            sessionsCount: 0
        })

        return {
            ...stats,
            averageAccuracy: stats.totalCards > 0 ? stats.totalCorrect / stats.totalCards : 0,
            averageTimePerCard: stats.totalCards > 0 ? stats.totalTime / stats.totalCards : 0,
            averageCardsPerSession: stats.sessionsCount > 0 ? stats.totalCards / stats.sessionsCount : 0
        }
    }
}