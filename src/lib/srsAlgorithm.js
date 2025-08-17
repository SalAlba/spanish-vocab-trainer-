// src/lib/srsAlgorithm.js
import { QUALITY_RATINGS, DEFAULT_SRS_SETTINGS, LEARNING_STEPS } from '../constants/srs'
import { CARD_STATES, LEARNING_STEP_INDEX } from '../constants/cardStates'

export class SRSAlgorithm {
    constructor(settings = DEFAULT_SRS_SETTINGS) {
        this.settings = { ...DEFAULT_SRS_SETTINGS, ...settings }
    }

    // Calculate next review for a card based on quality rating
    calculateNextReview(card, quality, responseTimeMs = null) {
        const currentTime = new Date()
        const wasCorrect = quality >= QUALITY_RATINGS.GOOD

        let newState = card.card_state
        let newInterval = card.interval_days
        let newEaseFactor = card.ease_factor
        let newLearningStep = card.learning_step
        let newRepetitions = card.repetitions
        let graduatedAt = card.graduated_at

        switch (card.card_state) {
            case CARD_STATES.NEW:
                return this.handleNewCard(quality, currentTime)

            case CARD_STATES.LEARNING:
                return this.handleLearningCard(card, quality, currentTime)

            case CARD_STATES.REVIEW:
                return this.handleReviewCard(card, quality, currentTime)

            case CARD_STATES.RELEARNING:
                return this.handleRelearningCard(card, quality, currentTime)

            default:
                throw new Error(`Unknown card state: ${card.card_state}`)
        }
    }

    handleNewCard(quality, currentTime) {
        if (quality === QUALITY_RATINGS.EASY) {
            // Graduate immediately to review state
            return {
                card_state: CARD_STATES.REVIEW,
                interval_days: this.settings.easy_interval_days,
                ease_factor: this.settings.default_ease_factor + this.settings.ease_factor_bonus,
                learning_step: 0,
                repetitions: 1,
                next_review_date: this.addDays(currentTime, this.settings.easy_interval_days),
                graduated_at: currentTime,
                was_correct: true
            }
        } else {
            // Enter learning state
            const stepIndex = quality >= QUALITY_RATINGS.GOOD ? LEARNING_STEP_INDEX.SECOND : LEARNING_STEP_INDEX.FIRST
            const intervalMinutes = this.settings.learning_steps_minutes[stepIndex]

            return {
                card_state: CARD_STATES.LEARNING,
                interval_days: 0,
                ease_factor: this.settings.default_ease_factor,
                learning_step: stepIndex,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, intervalMinutes),
                graduated_at: null,
                was_correct: quality >= QUALITY_RATINGS.GOOD
            }
        }
    }

    handleLearningCard(card, quality, currentTime) {
        if (quality === QUALITY_RATINGS.AGAIN) {
            // Restart learning from beginning
            return {
                card_state: CARD_STATES.LEARNING,
                interval_days: 0,
                ease_factor: card.ease_factor,
                learning_step: LEARNING_STEP_INDEX.FIRST,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, this.settings.learning_steps_minutes[0]),
                graduated_at: null,
                was_correct: false
            }
        }

        const nextStep = card.learning_step + 1

        if (nextStep >= this.settings.learning_steps_minutes.length) {
            // Graduate to review state
            return {
                card_state: CARD_STATES.REVIEW,
                interval_days: this.settings.graduating_interval_days,
                ease_factor: card.ease_factor,
                learning_step: 0,
                repetitions: 1,
                next_review_date: this.addDays(currentTime, this.settings.graduating_interval_days),
                graduated_at: currentTime,
                was_correct: true
            }
        } else {
            // Continue in learning state
            const intervalMinutes = this.settings.learning_steps_minutes[nextStep]

            return {
                card_state: CARD_STATES.LEARNING,
                interval_days: 0,
                ease_factor: card.ease_factor,
                learning_step: nextStep,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, intervalMinutes),
                graduated_at: null,
                was_correct: quality >= QUALITY_RATINGS.GOOD
            }
        }
    }

    handleReviewCard(card, quality, currentTime) {
        if (quality === QUALITY_RATINGS.AGAIN) {
            // Send back to relearning
            return {
                card_state: CARD_STATES.RELEARNING,
                interval_days: 0,
                ease_factor: Math.max(
                    this.settings.minimum_ease_factor,
                    card.ease_factor - this.settings.ease_factor_penalty
                ),
                learning_step: LEARNING_STEP_INDEX.FIRST,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, this.settings.learning_steps_minutes[0]),
                graduated_at: card.graduated_at,
                was_correct: false
            }
        }

        // Calculate new ease factor
        let newEaseFactor = card.ease_factor
        if (quality === QUALITY_RATINGS.HARD) {
            newEaseFactor = Math.max(
                this.settings.minimum_ease_factor,
                newEaseFactor - 0.15
            )
        } else if (quality === QUALITY_RATINGS.EASY) {
            newEaseFactor += this.settings.ease_factor_bonus
        }

        // Calculate new interval
        let newInterval
        if (quality === QUALITY_RATINGS.HARD) {
            newInterval = Math.max(1, Math.round(card.interval_days * 1.2))
        } else if (quality === QUALITY_RATINGS.EASY) {
            newInterval = Math.round(card.interval_days * newEaseFactor * 1.3)
        } else {
            newInterval = Math.round(card.interval_days * newEaseFactor)
        }

        // Apply maximum interval limit
        newInterval = Math.min(newInterval, this.settings.maximum_interval_days)

        return {
            card_state: CARD_STATES.REVIEW,
            interval_days: newInterval,
            ease_factor: newEaseFactor,
            learning_step: 0,
            repetitions: card.repetitions + 1,
            next_review_date: this.addDays(currentTime, newInterval),
            graduated_at: card.graduated_at,
            was_correct: true
        }
    }

    handleRelearningCard(card, quality, currentTime) {
        if (quality === QUALITY_RATINGS.AGAIN) {
            // Restart relearning from beginning
            return {
                card_state: CARD_STATES.RELEARNING,
                interval_days: 0,
                ease_factor: card.ease_factor,
                learning_step: LEARNING_STEP_INDEX.FIRST,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, this.settings.learning_steps_minutes[0]),
                graduated_at: card.graduated_at,
                was_correct: false
            }
        }

        const nextStep = card.learning_step + 1

        if (nextStep >= this.settings.learning_steps_minutes.length) {
            // Graduate back to review state
            const newInterval = Math.max(1, Math.round(card.interval_days * 0.5)) // Reduce interval after lapse

            return {
                card_state: CARD_STATES.REVIEW,
                interval_days: newInterval,
                ease_factor: card.ease_factor,
                learning_step: 0,
                repetitions: card.repetitions,
                next_review_date: this.addDays(currentTime, newInterval),
                graduated_at: card.graduated_at,
                was_correct: true
            }
        } else {
            // Continue in relearning state
            const intervalMinutes = this.settings.learning_steps_minutes[nextStep]

            return {
                card_state: CARD_STATES.RELEARNING,
                interval_days: 0,
                ease_factor: card.ease_factor,
                learning_step: nextStep,
                repetitions: 0,
                next_review_date: this.addMinutes(currentTime, intervalMinutes),
                graduated_at: card.graduated_at,
                was_correct: quality >= QUALITY_RATINGS.GOOD
            }
        }
    }

    // Utility methods
    addDays(date, days) {
        const result = new Date(date)
        result.setDate(result.getDate() + days)
        return result.toISOString()
    }

    addMinutes(date, minutes) {
        const result = new Date(date)
        result.setMinutes(result.getMinutes() + minutes)
        return result.toISOString()
    }

    // Get quality rating labels
    static getQualityLabel(quality) {
        switch (quality) {
            case QUALITY_RATINGS.AGAIN: return 'Again'
            case QUALITY_RATINGS.HARD: return 'Hard'
            case QUALITY_RATINGS.GOOD: return 'Good'
            case QUALITY_RATINGS.EASY: return 'Easy'
            default: return 'Unknown'
        }
    }

    // Get next review interval preview for UI
    getNextIntervalPreview(card, quality) {
        const result = this.calculateNextReview(card, quality)
        const now = new Date()
        const nextReview = new Date(result.next_review_date)
        const diffMs = nextReview.getTime() - now.getTime()

        if (diffMs < 1000 * 60 * 60) {
            // Less than an hour
            const minutes = Math.round(diffMs / (1000 * 60))
            return `${minutes}m`
        } else if (diffMs < 1000 * 60 * 60 * 24) {
            // Less than a day
            const hours = Math.round(diffMs / (1000 * 60 * 60))
            return `${hours}h`
        } else {
            // Days
            const days = Math.round(diffMs / (1000 * 60 * 60 * 24))
            return `${days}d`
        }
    }
}