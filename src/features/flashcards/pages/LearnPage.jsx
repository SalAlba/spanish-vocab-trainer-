// src/features/flashcards/pages/LearnPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useFlashcards } from '../hooks/useFlashcards'
import { useSRSAlgorithm } from '../hooks/useSRSAlgorithm'
import { StudySession } from '../components/StudySession'
import { BookOpen, Plus, ArrowLeft } from 'lucide-react'

export function LearnPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { newCards, loading, error, settings, createNewCards, getAvailableVocabulary, updateCard } = useFlashcards()
  const { processCardReview, createStudySession, updateStudySession } = useSRSAlgorithm(settings, user?.id)
  
  const [availableVocabulary, setAvailableVocabulary] = useState([])
  const [selectedVocabulary, setSelectedVocabulary] = useState([])
  const [showVocabularySelection, setShowVocabularySelection] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [studyMode, setStudyMode] = useState(false)

  useEffect(() => {
    if (showVocabularySelection) {
      loadAvailableVocabulary()
    }
  }, [showVocabularySelection])

  const loadAvailableVocabulary = async () => {
    try {
      const vocabulary = await getAvailableVocabulary(50)
      setAvailableVocabulary(vocabulary)
    } catch (error) {
      console.error('Error loading vocabulary:', error)
    }
  }

  const handleStartLearning = async () => {
    if (newCards.length === 0) {
      setShowVocabularySelection(true)
      return
    }

    try {
      // Create study session
      const session = await createStudySession({
        session_date: new Date().toISOString().split('T')[0],
        cards_studied: 0,
        new_cards_learned: 0,
        correct_answers: 0,
        total_study_time_ms: 0
      })
      
      setSessionId(session.id)
      setStudyMode(true)
    } catch (error) {
      console.error('Error starting learning session:', error)
    }
  }

  const handleAddVocabulary = async () => {
    if (selectedVocabulary.length === 0) return

    try {
      await createNewCards(selectedVocabulary.map(v => v.id))
      setShowVocabularySelection(false)
      setSelectedVocabulary([])
    } catch (error) {
      console.error('Error adding vocabulary:', error)
    }
  }

  const handleCardReview = async (card, quality, responseTime) => {
    try {
      await processCardReview(card, quality, responseTime, sessionId)
      await updateCard(card.id, { last_reviewed_at: new Date().toISOString() })
    } catch (error) {
      console.error('Error processing card review:', error)
    }
  }

  const handleSessionComplete = async (sessionStats) => {
    try {
      if (sessionId) {
        await updateStudySession(sessionId, {
          cards_studied: sessionStats.cardsStudied,
          new_cards_learned: sessionStats.cardsStudied, // All cards in learn page are new
          correct_answers: sessionStats.correctAnswers,
          total_study_time_ms: sessionStats.totalTime,
          average_response_time_ms: sessionStats.averageResponseTime,
          ended_at: new Date().toISOString()
        })
      }
    } catch (error) {
      console.error('Error completing session:', error)
    }
  }

  const handleBackToDashboard = () => {
    navigate('/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error loading learning data</div>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleBackToDashboard}
            className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (studyMode) {
    return (
      <StudySession
        cards={newCards}
        onCardReview={handleCardReview}
        onSessionComplete={handleSessionComplete}
        onSessionEnd={handleBackToDashboard}
        sessionType="learn"
      />
    )
  }

  if (showVocabularySelection) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowVocabularySelection(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <ArrowLeft size={20} />
                </button>
                <h1 className="text-xl font-semibold text-gray-900">
                  Add New Vocabulary
                </h1>
              </div>
              <button
                onClick={handleAddVocabulary}
                disabled={selectedVocabulary.length === 0}
                className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium"
              >
                Add {selectedVocabulary.length} Words
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <p className="text-gray-600">
              Select vocabulary words you want to learn. These will be added to your study deck.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableVocabulary.map((vocab) => {
              const isSelected = selectedVocabulary.some(v => v.id === vocab.id)
              
              return (
                <div
                  key={vocab.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedVocabulary(prev => prev.filter(v => v.id !== vocab.id))
                    } else {
                      setSelectedVocabulary(prev => [...prev, vocab])
                    }
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">{vocab.spanish_word}</h3>
                    <div className="flex items-center space-x-1">
                      {vocab.difficulty_level && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          Level {vocab.difficulty_level}
                        </span>
                      )}
                      {isSelected && (
                        <div className="w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{vocab.english_translation}</p>
                  {vocab.word_type && (
                    <span className="text-xs text-gray-500 italic">{vocab.word_type}</span>
                  )}
                  {vocab.example_sentence_spanish && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500 italic">
                        "{vocab.example_sentence_spanish}"
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {availableVocabulary.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No new vocabulary available
              </h3>
              <p className="text-gray-600">
                You've added all available vocabulary words. More will be added soon!
              </p>
            </div>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToDashboard}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">
                Learn New Words
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
            <BookOpen className="mx-auto h-16 w-16 text-primary-500 mb-6" />
            
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Learn New Spanish Words?
            </h2>
            
            <div className="mb-8">
              {newCards.length > 0 ? (
                <div>
                  <p className="text-gray-600 mb-4">
                    You have <span className="font-semibold text-primary-600">{newCards.length}</span> new cards ready to learn.
                  </p>
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
                    <h3 className="font-medium text-primary-900 mb-2">Today's Learning Goal</h3>
                    <p className="text-sm text-primary-700">
                      Target: {settings?.daily_new_cards || 10} new words per day
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 mb-4">
                    No new cards available. Add some vocabulary words to start learning!
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {newCards.length > 0 ? (
                <button
                  onClick={handleStartLearning}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Start Learning ({newCards.length} cards)
                </button>
              ) : (
                <button
                  onClick={() => setShowVocabularySelection(true)}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <Plus size={20} />
                  Add New Vocabulary
                </button>
              )}
              
              {newCards.length > 0 && (
                <button
                  onClick={() => setShowVocabularySelection(true)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  Add More Vocabulary
                </button>
              )}
            </div>

            {settings && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Learning Settings</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Daily new cards: {settings.daily_new_cards}</p>
                  <p>Both directions: {settings.show_both_directions ? 'Yes' : 'No'}</p>
                  <p>Randomize order: {settings.randomize_card_order ? 'Yes' : 'No'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}