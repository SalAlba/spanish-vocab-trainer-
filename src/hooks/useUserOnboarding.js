// src/hooks/useUserOnboarding.js
import { useEffect, useState } from 'react'
import { userSettingsService } from '../services/userSettingsService'
import { userStatsService } from '../services/userStatsService'
import { userCardsService } from '../services/userCardsService'
import { vocabularyService } from '../services/vocabularyService'

export function useUserOnboarding(userId) {
    const [isOnboarding, setIsOnboarding] = useState(false)
    const [onboardingComplete, setOnboardingComplete] = useState(false)

    useEffect(() => {
        if (userId) {
            initializeNewUser(userId)
        }
    }, [userId])

    const initializeNewUser = async (userId) => {
        try {
            setIsOnboarding(true)

            // 1. Create/get user settings
            const settings = await userSettingsService.getOrCreateUserSettings(userId)

            // 2. Create/get user stats
            const stats = await userStatsService.getOrCreateUserStats(userId)

            // 3. Check if user has any cards (indicates returning user)
            const cardStats = await userCardsService.getUserCardStats(userId)

            // 4. If new user (no cards), optionally create some starter cards
            if (cardStats.total === 0) {
                await createStarterCards(userId, settings.show_both_directions)
            }

            setOnboardingComplete(true)
        } catch (error) {
            console.error('Error during user onboarding:', error)
        } finally {
            setIsOnboarding(false)
        }
    }

    const createStarterCards = async (userId, showBothDirections = true) => {
        try {
            // Get the first 10 most common vocabulary words
            const starterVocabulary = await vocabularyService.getVocabularyByFrequency(10)

            if (starterVocabulary.length > 0) {
                const vocabularyIds = starterVocabulary.map(v => v.id)
                await userCardsService.createUserCards(userId, vocabularyIds, showBothDirections)
                console.log(`Created starter cards for ${starterVocabulary.length} vocabulary words`)
            }
        } catch (error) {
            console.error('Error creating starter cards:', error)
            // Don't throw - this is optional onboarding step
        }
    }

    return {
        isOnboarding,
        onboardingComplete,
        initializeNewUser
    }
}