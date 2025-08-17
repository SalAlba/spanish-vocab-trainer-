// src/constants/cardStates.js

// Card states in the SRS system
export const CARD_STATES = {
    NEW: 'new',           // Card hasn't been studied yet
    LEARNING: 'learning', // Card is in learning phase (short intervals)
    REVIEW: 'review',     // Card has graduated and is in review phase
    RELEARNING: 'relearning' // Card was forgotten and needs to be relearned
}

// Card directions for bilingual learning
export const CARD_DIRECTIONS = {
    ES_TO_EN: 'es_to_en', // Spanish to English
    EN_TO_ES: 'en_to_es'  // English to Spanish
}

// Learning steps (0-based index)
export const LEARNING_STEP_INDEX = {
    FIRST: 0,   // First learning step (1 minute)
    SECOND: 1,  // Second learning step (10 minutes)
    FINAL: 2    // Final learning step (1 day)
}

// Difficulty levels for vocabulary
export const DIFFICULTY_LEVELS = {
    BEGINNER: 1,
    ELEMENTARY: 2,
    INTERMEDIATE: 3,
    ADVANCED: 4,
    EXPERT: 5
}

// Word types
export const WORD_TYPES = {
    NOUN: 'noun',
    VERB: 'verb',
    ADJECTIVE: 'adjective',
    ADVERB: 'adverb',
    PREPOSITION: 'preposition',
    CONJUNCTION: 'conjunction',
    PRONOUN: 'pronoun',
    INTERJECTION: 'interjection',
    PHRASE: 'phrase'
}