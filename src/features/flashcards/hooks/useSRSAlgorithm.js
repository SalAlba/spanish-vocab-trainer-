// src/features/flashcards/hooks/useSRSAlgorithm.js
import { useState, useCallback } from 'react'
import { SRSAlgorithm } from '../../../lib/srsAlgorithm'
import { reviewsService } from '../../../services/reviewsService'
import { studySessionsService } from '../../../services/studySessionsService'
import { userStatsService } from '../../../services/userStatsService'
import { userCardsService } from '../../../services/userCardsService'

export function useSRSAlgorithm(settings, userId) {
    const [srsAlgorithm] = useState(() => new SRSAlgorithm(settings))

    const processCardReview = useCallback(async (card, quality, responseTimeMs, sessionId = null) => {
        try {
            // Calculate next review using SRS algorithm
            const srsResult = srsAlgorithm.calculateNextReview(card, quality, responseTimeMs)

            // Prepare card updates
            const cardUpdates = {
                card_state: srsResult.card_state,
                ease_factor: srsResult.ease_factor,
                interval_days: srsResult.interval_days,
                repetitions: srsResult.repetitions,
                learning_step: srsResult.learning_step,
                next_review_date: srsResult.next_review_date,
                last_reviewed_at: new Date().toISOString(),
                total_reviews: card.total_reviews + 1,
                correct_reviews: card.correct_reviews + (srsResult.was_correct ? 1 : 0),
                lapse_count: srsResult.was_correct ? card.lapse_count : card.lapse_count + 1,
                average_response_time_ms: card.average_response_time_ms
                    ? Math.round((card.average_response_time_ms * card.total_reviews + responseTimeMs) / (card.total_reviews + 1))
                    : responseTimeMs,
                streak_count: srsResult.was_correct ? card.streak_count + 1 : 0
            }

            // If card graduated for the first time
            if (srsResult.graduated_at && !card.graduated_at) {
                cardUpdates.graduated_at = srsResult.graduated_at
            }

            // Create review record
            const reviewData = {
                user_card_id: card.id,
                quality,
                response_time_ms: responseTimeMs,
                was_correct: srsResult.was_correct,
                previous_interval_days: card.interval_days,
                previous_ease_factor: card.ease_factor,
                review_session_id: sessionId
            }

            // Execute both updates using Supabase services
            const [updatedCard, reviewRecord] = await Promise.all([
                // Update the card using userCardsService
                userCardsService.updateCardAfterReview(card.id, cardUpdates),

                // Create review record
                reviewsService.createReview(reviewData)
            ])

            return {
                updatedCard,
                reviewRecord,
                srsResult
            }
        } catch (error) {
            console.error('Error processing card review:', error)
            throw error
        }
    }, [srsAlgorithm])

    const createStudySession = useCallback(async (sessionData) => {
        try {
            // Use the new method that handles existing sessions
            return await studySessionsService.getOrCreateTodaySession(userId)
        } catch (error) {
            console.error('Error creating study session:', error)
            throw error
        }
    }, [userId])

    const updateStudySession = useCallback(async (sessionId, updates) => {
        try {
            // Round any decimal values to integers for database compatibility
            const cleanedUpdates = {
                ...updates,
                // Ensure average_response_time_ms is an integer
                average_response_time_ms: updates.average_response_time_ms
                    ? Math.round(updates.average_response_time_ms)
                    : updates.average_response_time_ms
            }

            // Use cumulative update for today's session
            return await studySessionsService.updateTodaySession(userId, cleanedUpdates)
        } catch (error) {
            console.error('Error updating study session:', error)
            throw error
        }
    }, [userId])

    const updateUserStats = useCallback(async (statsUpdates) => {
        try {
            return await userStatsService.updateUserStats(userId, statsUpdates)
        } catch (error) {
            console.error('Error updating user stats:', error)
            throw error
        }
    }, [userId])

    const getNextReviewPreview = useCallback((card, quality) => {
        return srsAlgorithm.getNextIntervalPreview(card, quality)
    }, [srsAlgorithm])

    const calculateOptimalRetention = useCallback((cardHistory) => {
        // Calculate optimal retention rate based on card review history
        // This is a simplified version - could be enhanced with more sophisticated algorithms
        if (!cardHistory || cardHistory.length < 5) {
            return settings?.target_retention || 0.9
        }

        const recentReviews = cardHistory.slice(-10)
        const correctRate = recentReviews.filter(r => r.was_correct).length / recentReviews.length

        // Adjust target retention based on performance
        if (correctRate > 0.95) {
            return Math.min(0.98, (settings?.target_retention || 0.9) + 0.05)
        } else if (correctRate < 0.8) {
            return Math.max(0.75, (settings?.target_retention || 0.9) - 0.05)
        }

        return settings?.target_retention || 0.9
    }, [settings])

    return {
        processCardReview,
        createStudySession,
        updateStudySession,
        updateUserStats,
        getNextReviewPreview,
        calculateOptimalRetention,
        srsAlgorithm
    }
}