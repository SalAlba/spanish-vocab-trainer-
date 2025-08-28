// src/features/flashcards/hooks/useFlashcards.js
import { useState, useEffect } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { userCardsService } from '../../../services/userCardsService'
import { vocabularyService } from '../../../services/vocabularyService'
import { userSettingsService } from '../../../services/userSettingsService'

export function useFlashcards() {
    const { user } = useAuth()
    const [reviewCards, setReviewCards] = useState([])
    const [newCards, setNewCards] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [settings, setSettings] = useState(null)

    useEffect(() => {
        if (user) {
            loadFlashcardData()
        }
    }, [user])

    const loadFlashcardData = async () => {
        try {

            console.log('/////////');
            console.log('useFlashcards: loadFlashcardData called (useEffect)');
            console.log('/////////');
            setLoading(true)
            setError(null)

            // Load user settings first
            const userSettings = await userSettingsService.getOrCreateUserSettings(user.id)
            setSettings(userSettings)

            // Load cards for review
            const cardsForReview = await userCardsService.getCardsForReview(user.id, userSettings.daily_review_limit)
            setReviewCards(cardsForReview)

            // Load new cards for learning
            const newCardsForLearning = await userCardsService.getNewCardsForLearning(user.id, userSettings.daily_new_cards)
            setNewCards(newCardsForLearning)

        } catch (err) {
            console.error('Error loading flashcard data:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const createNewCards = async (vocabularyIds) => {
        try {
            setLoading(true)
            const createdCards = await userCardsService.createUserCards(
                user.id,
                vocabularyIds,
                settings?.show_both_directions ?? true
            )

            // Refresh new cards list
            const updatedNewCards = await userCardsService.getNewCardsForLearning(user.id, settings?.daily_new_cards || 10)
            setNewCards(updatedNewCards)

            return createdCards
        } catch (err) {
            console.error('Error creating new cards:', err)
            setError(err.message)
            throw err
        } finally {
            setLoading(false)
        }
    }

    const getAvailableVocabulary = async (limit = 50) => {
        try {
            // Get vocabulary that user hasn't created cards for yet
            const allVocabulary = await vocabularyService.getVocabularyByFrequency(limit * 2)
            const vocabularyIds = allVocabulary.map(v => v.id)
            const availableIds = await userCardsService.hasCardsForVocabulary(user.id, vocabularyIds)

            return allVocabulary.filter(v => availableIds.includes(v.id)).slice(0, limit)
        } catch (err) {
            console.error('Error getting available vocabulary:', err)
            setError(err.message)
            return []
        }
    }

    const updateCard = async (cardId, updates) => {
        try {
            const updatedCard = await userCardsService.updateCardAfterReview(cardId, updates)

            // Update the card in our local state
            setReviewCards(prev => prev.map(card =>
                card.id === cardId ? updatedCard : card
            ))
            setNewCards(prev => prev.map(card =>
                card.id === cardId ? updatedCard : card
            ))

            return updatedCard
        } catch (err) {
            console.error('Error updating card:', err)
            setError(err.message)
            throw err
        }
    }

    const refreshCards = () => {
        loadFlashcardData()
    }

    return {
        reviewCards,
        newCards,
        loading,
        error,
        settings,
        createNewCards,
        getAvailableVocabulary,
        updateCard,
        refreshCards
    }
}