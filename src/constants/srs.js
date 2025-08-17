// src/constants/srs.js

// Quality ratings for review responses
export const QUALITY_RATINGS = {
    AGAIN: 0,    // Completely forgot, restart learning
    HARD: 1,     // Remembered with difficulty
    GOOD: 2,     // Remembered correctly with some effort
    EASY: 3      // Remembered easily
}

// Default SRS settings
export const DEFAULT_SRS_SETTINGS = {
    target_retention: 0.9,
    learning_steps_minutes: [1, 10, 1440], // 1min, 10min, 1day
    graduating_interval_days: 1,
    easy_interval_days: 4,
    maximum_interval_days: 365,
    minimum_ease_factor: 1.3,
    default_ease_factor: 2.5,
    ease_factor_bonus: 0.15,
    ease_factor_penalty: 0.2
}

// Learning step intervals in minutes
export const LEARNING_STEPS = {
    STEP_1: 1,      // 1 minute
    STEP_2: 10,     // 10 minutes  
    STEP_3: 1440    // 1 day (1440 minutes)
}

// Card review intervals for new cards based on quality
export const NEW_CARD_INTERVALS = {
    [QUALITY_RATINGS.AGAIN]: LEARNING_STEPS.STEP_1,
    [QUALITY_RATINGS.HARD]: LEARNING_STEPS.STEP_1,
    [QUALITY_RATINGS.GOOD]: LEARNING_STEPS.STEP_2,
    [QUALITY_RATINGS.EASY]: DEFAULT_SRS_SETTINGS.easy_interval_days * 1440 // Convert to minutes
}