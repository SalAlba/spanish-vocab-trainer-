// src/features/flashcards/pages/ReviewPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useFlashcards } from '../hooks/useFlashcards'
import { useSRSAlgorithm } from '../hooks/useSRSAlgorithm'
import { StudySession } from '../components/StudySession'
import { RefreshCw, ArrowLeft, Clock } from 'lucide-react'

export function ReviewPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { reviewCards, loading, error, settings, updateCard } = useFlashcards()
  const { processCardReview, createStudySession, updateStudySession } = useSRSAlgorithm(settings, user?.id)
  
  const [sessionId, setSessionId] = useState(null)
  const [studyMode, setStudyMode] = useState(false)
  const [sessionCards, setSessionCards] = useState([])

  const handleStartReview = async () => {
    if (reviewCards.length === 0) return

    try {
      // Create study session
      const session = await createStudySession({
        session_date: new Date().toISOString().split('T')[0],
        cards_studied: 0,
        cards_reviewed: 0,
        correct_answers: 0,
        total_study_time_ms: 0
      })
      
      setSessionId(session.id)
      
      // Shuffle cards if randomization is enabled
      const cardsToStudy = settings?.randomize_card_order 
        ? [...reviewCards].sort(() => Math.random() - 0.5)
        : reviewCards
      
      setSessionCards(cardsToStudy)
      setStudyMode(true)
    } catch (error) {
      console.error('Error starting review session:', error)
    }
  }

  const handleCardReview = async (card, quality, responseTime) => {
    try {
      const result = await processCardReview(card, quality, responseTime, sessionId)
      await updateCard(card.id, result.updatedCard)
    } catch (error) {
      console.error('Error processing card review:', error)
    }
  }

  const handleSessionComplete = async (sessionStats) => {
    try {
      if (sessionId) {
        await updateStudySession(sessionId, {
          cards_studied: sessionStats.cardsStudied,
          cards_reviewed: sessionStats.cardsStudied, // All cards in review page are reviews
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
          <div className="text-red-500 text-xl mb-4">Error loading review data</div>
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
        cards={sessionCards}
        onCardReview={handleCardReview}
        onSessionComplete={handleSessionComplete}
        onSessionEnd={handleBackToDashboard}
        sessionType="review"
      />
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
                Review Cards
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
            <RefreshCw className="mx-auto h-16 w-16 text-primary-500 mb-6" />
            
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Review Your Spanish Cards
            </h2>
            
            <div className="mb-8">
              {reviewCards.length > 0 ? (
                <div>
                  <p className="text-gray-600 mb-4">
                    You have <span className="font-semibold text-primary-600">{reviewCards.length}</span> cards due for review.
                  </p>
                  
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
                    <h3 className="font-medium text-primary-900 mb-2">Review Overview</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-primary-700">Cards due today:</span>
                        <span className="font-semibold text-primary-900 ml-2">{reviewCards.length}</span>
                      </div>
                      <div>
                        <span className="text-primary-700">Daily limit:</span>
                        <span className="font-semibold text-primary-900 ml-2">{settings?.daily_review_limit || 100}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card breakdown by state */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {['learning', 'review', 'relearning'].map(state => {
                      const count = reviewCards.filter(card => card.card_state === state).length
                      if (count === 0) return null
                      
                      return (
                        <div key={state} className="text-center">
                          <div className="text-2xl font-bold text-gray-700">{count}</div>
                          <div className="text-sm text-gray-500 capitalize">{state}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-6xl mb-4">🎉</div>
                  <p className="text-gray-600 mb-4">
                    No cards due for review right now. Great job staying on top of your studies!
                  </p>
                  <div className="bg-success-50 border border-success-200 rounded-lg p-4 mb-6">
                    <h3 className="font-medium text-success-900 mb-1">All Caught Up!</h3>
                    <p className="text-sm text-success-700">
                      Check back later for more cards to review, or learn some new vocabulary.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {reviewCards.length > 0 ? (
                <button
                  onClick={handleStartReview}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Start Review ({reviewCards.length} cards)
                </button>
              ) : (
                <button
                  onClick={() => navigate('/learn')}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Learn New Words Instead
                </button>
              )}
              
              <button
                onClick={handleBackToDashboard}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
              >
                Back to Dashboard
              </button>
            </div>

            {/* Review tips */}
            {reviewCards.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Review Tips</h3>
                <div className="text-xs text-gray-600 space-y-2 text-left">
                  <div className="flex items-start space-x-2">
                    <Clock size={12} className="mt-0.5 text-gray-400" />
                    <p>Try to answer within 10 seconds for best retention</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-3 h-3 bg-success-500 rounded-full mt-0.5 flex-shrink-0"></div>
                    <p>Rate "Easy" only if you knew it instantly</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-3 h-3 bg-error-500 rounded-full mt-0.5 flex-shrink-0"></div>
                    <p>Don't hesitate to mark "Again" if you forgot</p>
                  </div>
                </div>
              </div>
            )}

            {settings && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Review Settings</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Daily review limit: {settings.daily_review_limit}</p>
                  <p>Target retention: {Math.round(settings.target_retention * 100)}%</p>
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