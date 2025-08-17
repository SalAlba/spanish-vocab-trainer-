// src/services/vocabularyService.js
import { supabase } from '../lib/supabase'

export const vocabularyService = {
    // Get vocabulary by frequency (most common first)
    async getVocabularyByFrequency(limit = 1000) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .select('*')
            .order('frequency_rank', { ascending: true })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get vocabulary by difficulty level
    async getVocabularyByDifficulty(difficultyLevel, limit = 100) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .select('*')
            .eq('difficulty_level', difficultyLevel)
            .order('frequency_rank', { ascending: true })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get vocabulary by IDs
    async getVocabularyByIds(vocabularyIds) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .select('*')
            .in('id', vocabularyIds)

        if (error) throw error
        return data
    },

    // Get single vocabulary item
    async getVocabularyById(vocabularyId) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .select('*')
            .eq('id', vocabularyId)
            .single()

        if (error) throw error
        return data
    },

    // Search vocabulary
    async searchVocabulary(query, limit = 50) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .select('*')
            .or(`spanish_word.ilike.%${query}%,english_translation.ilike.%${query}%`)
            .order('frequency_rank', { ascending: true })
            .limit(limit)

        if (error) throw error
        return data
    },

    // Get random vocabulary for learning (that user hasn't started yet)
    async getNewVocabularyForUser(userId, limit = 10) {
        const { data, error } = await supabase
            .rpc('get_new_vocabulary_for_user', {
                p_user_id: userId,
                p_limit: limit
            })

        if (error) throw error
        return data
    },

    // Bulk create vocabulary (for admin/seeding)
    async createVocabulary(vocabularyArray) {
        const { data, error } = await supabase
            .from('spain_vocabulary')
            .insert(vocabularyArray)
            .select()

        if (error) throw error
        return data
    }
}