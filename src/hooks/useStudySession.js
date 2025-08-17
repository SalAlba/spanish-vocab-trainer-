// src/hooks/useStudySession.js
import { useState, useEffect, useRef } from 'react'
import { useTimer } from './useTimer'
import { studySessionsService } from '../services/studySessionsService'

export function useStudySession(userId) {
    const [session, setSession] = useState(null)
    const [sessionStats, setSessionStats] = useState({
        cardsStudied: 0,
        correctAnswers: 0,
        newCardsLearned: 0,
        cardsReviewed: 0,
        responseTimeMs: []
    })
    const [isActive, setIsActive] = useState(false)
    const { time: sessionTime, start: startTimer, stop: stopTimer, reset: resetTimer } = useTimer()
    const sessionStartTimeRef = useRef(null)

    // Initialize or get today's session
    useEffect(() => {
        if (userId && !session) {
            initializeSession()
        }
    }, [userId])

    const initializeSession = async () => {
        try {
            const todaySession = await studySessionsService.getOrCreateTodaySession(userId)
            setSession(todaySession)

            // Initialize stats from existing session
            setSessionStats(prev => ({
                ...prev,
                cardsStudied: todaySession.cards_studied || 0,
                correctAnswers: todaySession.correct_answers || 0,
                newCardsLearned: todaySession.new_cards_learned || 0,
                cardsReviewed: todaySession.cards_reviewed || 0
            }))
        } catch (error) {
            console.error('Error initializing study session:', error)
        }
    }

    const startSession = () => {
        if (!isActive) {
            setIsActive(true)
            startTimer()
            sessionStartTimeRef.current = Date.now()
        }
    }

    const pauseSession = () => {
        if (isActive) {
            setIsActive(false)
            stopTimer()
        }
    }

    const resumeSession = () => {
        if (!isActive) {
            setIsActive(true)
            startTimer()
        }
    }

    const endSession = async () => {
        if (isActive) {
            stopTimer()
            setIsActive(false)
        }

        if (session) {
            try {
                const averageResponseTime = sessionStats.responseTimeMs.length > 0
                    ? sessionStats.responseTimeMs.reduce((a, b) => a + b, 0) / sessionStats.responseTimeMs.length
                    : 0

                await studySessionsService.updateStudySession(session.id, {
                    cards_studied: sessionStats.cardsStudied,
                    correct_answers: sessionStats.correctAnswers,
                    new_cards_learned: sessionStats.newCardsLearned,
                    cards_reviewed: sessionStats.cardsReviewed,
                    total_study_time_ms: sessionTime,
                    average_response_time_ms: Math.round(averageResponseTime),
                    ended_at: new Date().toISOString()
                })
            } catch (error) {
                console.error('Error ending study session:', error)
            }
        }
    }

    const recordCardStudied = (wasCorrect, isNewCard = false, responseTimeMs = 0) => {
        setSessionStats(prev => ({
            ...prev,
            cardsStudied: prev.cardsStudied + 1,
            correctAnswers: prev.correctAnswers + (wasCorrect ? 1 : 0),
            newCardsLearned: prev.newCardsLearned + (isNewCard ? 1 : 0),
            cardsReviewed: prev.cardsReviewed + (isNewCard ? 0 : 1),
            responseTimeMs: [...prev.responseTimeMs, responseTimeMs]
        }))

        // Auto-start session if not already active
        if (!isActive) {
            startSession()
        }
    }

    const getSessionSummary = () => {
        const accuracy = sessionStats.cardsStudied > 0
            ? (sessionStats.correctAnswers / sessionStats.cardsStudied) * 100
            : 0

        const averageResponseTime = sessionStats.responseTimeMs.length > 0
            ? sessionStats.responseTimeMs.reduce((a, b) => a + b, 0) / sessionStats.responseTimeMs.length
            : 0

        const studyTimeMinutes = Math.round(sessionTime / 60000)

        return {
            cardsStudied: sessionStats.cardsStudied,
            correctAnswers: sessionStats.correctAnswers,
            accuracy: Math.round(accuracy),
            newCardsLearned: sessionStats.newCardsLearned,
            cardsReviewed: sessionStats.cardsReviewed,
            studyTimeMs: sessionTime,
            studyTimeMinutes,
            averageResponseTimeMs: Math.round(averageResponseTime),
            sessionId: session?.id
        }
    }

    const resetSession = () => {
        setSessionStats({
            cardsStudied: 0,
            correctAnswers: 0,
            newCardsLearned: 0,
            cardsReviewed: 0,
            responseTimeMs: []
        })
        resetTimer()
        setIsActive(false)
        sessionStartTimeRef.current = null
    }

    // Auto-save session periodically
    useEffect(() => {
        if (!isActive || !session) return

        const interval = setInterval(async () => {
            try {
                const averageResponseTime = sessionStats.responseTimeMs.length > 0
                    ? sessionStats.responseTimeMs.reduce((a, b) => a + b, 0) / sessionStats.responseTimeMs.length
                    : 0

                await studySessionsService.updateStudySession(session.id, {
                    cards_studied: sessionStats.cardsStudied,
                    correct_answers: sessionStats.correctAnswers,
                    new_cards_learned: sessionStats.newCardsLearned,
                    cards_reviewed: sessionStats.cardsReviewed,
                    total_study_time_ms: sessionTime,
                    average_response_time_ms: Math.round(averageResponseTime)
                })
            } catch (error) {
                console.error('Error auto-saving session:', error)
            }
        }, 30000) // Auto-save every 30 seconds

        return () => clearInterval(interval)
    }, [isActive, session, sessionStats, sessionTime])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (isActive) {
                endSession()
            }
        }
    }, [])

    return {
        session,
        sessionStats,
        sessionTime,
        isActive,
        startSession,
        pauseSession,
        resumeSession,
        endSession,
        recordCardStudied,
        getSessionSummary,
        resetSession,
        initializeSession
    }
}