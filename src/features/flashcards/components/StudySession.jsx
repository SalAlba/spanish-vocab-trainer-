// src/features/flashcards/components/StudySession.jsx
import { useState, useEffect, useCallback } from 'react'
import { Flashcard } from './Flashcard'
import { X, Check, RotateCcw } from 'lucide-react'

export function StudySession({ 
  cards, 
  onCardReview, 
  onSessionComplete, 
  onSessionEnd,
  sessionType = 'review' // 'learn' or 'review'
}) {
  const [sessionCards, setSessionCards] = useState([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [sessionStats, setSessionStats] = useState({
    cardsStudied: 0,
    correctAnswers: 0,
    startTime: Date.now(),
    totalResponseTime: 0,
    uniqueCardsStudied: new Set()
  })
  const [isCompleted, setIsCompleted] = useState(false)

  // Initialize session cards
  useEffect(() => {
    if (cards.length > 0) {
      setSessionCards([...cards])
    }
  }, [cards])

  const currentCard = sessionCards[currentCardIndex]
  const progress = sessionCards.length > 0 ? ((currentCardIndex + 1) / sessionCards.length) * 100 : 0

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (isCompleted) return

      if (!showAnswer && event.code === 'Space') {
        event.preventDefault()
        setShowAnswer(true)
        return
      }

      if (showAnswer) {
        switch (event.key) {
          case '1':
            event.preventDefault()
            handleRating(0) // Again
            break
          case '2':
            event.preventDefault()
            handleRating(1) // Hard
            break
          case '3':
            event.preventDefault()
            handleRating(2) // Good
            break
          case '4':
            event.preventDefault()
            handleRating(3) // Easy
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [showAnswer, isCompleted])

  const handleReveal = useCallback((responseTime) => {
    setShowAnswer(true)
  }, [])

  const handleRating = useCallback((quality, responseTime = 0) => {
    const wasCorrect = quality >= 2 // Good or Easy
    const cardId = currentCard.id
    
    // Update session stats
    setSessionStats(prev => ({
      ...prev,
      cardsStudied: prev.cardsStudied + 1,
      correctAnswers: prev.correctAnswers + (wasCorrect ? 1 : 0),
      totalResponseTime: prev.totalResponseTime + responseTime,
      uniqueCardsStudied: new Set([...prev.uniqueCardsStudied, cardId])
    }))

    // Report card review to parent
    onCardReview(currentCard, quality, responseTime)

    // Handle card progression
    if (quality === 0) { // Again - forgot it, requeue the card
      handleAgainCard()
    } else { // Hard, Good, Easy - move to next card normally
      handleNextCard()
    }
  }, [currentCard, onCardReview])

  const handleAgainCard = useCallback(() => {
    // For "Again" cards, requeue them to appear later in the same session
    const updatedCards = [...sessionCards]
    const currentCardData = updatedCards[currentCardIndex]
    
    // Calculate where to reinsert the card (after 2-4 cards, but not at the end)
    const remainingCards = updatedCards.length - currentCardIndex - 1
    const reinsertOffset = Math.min(
      Math.max(2, Math.floor(remainingCards * 0.4)), // 40% through remaining, minimum 2 cards ahead
      remainingCards
    )
    const reinsertPosition = currentCardIndex + 1 + reinsertOffset
    
    // Only requeue if there are more cards after current position
    if (reinsertPosition < updatedCards.length) {
      // Remove current card and reinsert it later
      updatedCards.splice(currentCardIndex, 1)
      updatedCards.splice(reinsertPosition - 1, 0, currentCardData)
    }
    // If we're near the end, just move to next card normally
    
    setSessionCards(updatedCards)
    setShowAnswer(false)
    
    // Move to next card or complete session
    if (currentCardIndex >= updatedCards.length) {
      completeSession()
    }
    // currentCardIndex stays the same, so we see the next card
  }, [sessionCards, currentCardIndex])

  const handleNextCard = useCallback(() => {
    // For passed cards (Hard, Good, Easy), just move to next card
    setShowAnswer(false)
    
    // Move to next card or complete session
    if (currentCardIndex + 1 >= sessionCards.length) {
      completeSession()
    } else {
      setCurrentCardIndex(prev => prev + 1)
    }
  }, [currentCardIndex, sessionCards.length])

  const completeSession = () => {
    setIsCompleted(true)
    const endTime = Date.now()
    const finalStats = {
      ...sessionStats,
      endTime,
      totalTime: endTime - sessionStats.startTime,
      averageResponseTime: sessionStats.totalResponseTime / sessionStats.cardsStudied,
      accuracy: sessionStats.correctAnswers / sessionStats.cardsStudied,
      uniqueCardsCount: sessionStats.uniqueCardsStudied.size
    }
    onSessionComplete?.(finalStats)
  }

  const handleEndSession = () => {
    onSessionEnd?.()
  }

  if (!currentCard || sessionCards.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No cards to {sessionType === 'learn' ? 'learn' : 'review'} right now!
          </h2>
          <p className="text-gray-600 mb-6">
            {sessionType === 'learn' 
              ? 'You\'ve learned all available new words for today.'
              : 'All your cards are up to date. Great work!'}
          </p>
          <button
            onClick={handleEndSession}
            className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-lg font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (isCompleted) {
    const accuracy = Math.round(sessionStats.accuracy * 100)
    const studyTimeMinutes = Math.round(sessionStats.totalTime / 60000)
    
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-6xl mb-4">
              {accuracy >= 80 ? '🎉' : accuracy >= 60 ? '👍' : '💪'}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Session Complete!
            </h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cards studied:</span>
                <span className="font-semibold">{sessionStats.uniqueCardsStudied.size}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total attempts:</span>
                <span className="font-semibold">{sessionStats.cardsStudied}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Accuracy:</span>
                <span className="font-semibold">{accuracy}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Study time:</span>
                <span className="font-semibold">{studyTimeMinutes}m</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Correct answers:</span>
                <span className="font-semibold text-success-600">
                  {sessionStats.correctAnswers}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleEndSession}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                Back to Dashboard
              </button>
              
              {sessionType === 'review' && (
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw size={18} />
                  Study More Cards
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {sessionType === 'learn' ? 'Learning New Words' : 'Review Session'}
              </h1>
              <span className="text-sm text-gray-500">
                {currentCardIndex + 1} of {sessionCards.length}
              </span>
            </div>
            
            <button
              onClick={handleEndSession}
              className="text-gray-500 hover:text-gray-700 p-2 rounded-md"
              title="End session"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Progress bar */}
          <div className="h-1 bg-gray-200">
            <div 
              className="h-full bg-primary-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* SRS Info for "Again" cards */}
        {sessionType === 'learn' && (
          <div className="mb-6 text-center">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm">
              <span>💡 Tip: Cards you "forgot" will reappear later in this session</span>
            </div>
          </div>
        )}

        <div className="flex justify-center">
          <Flashcard
            key={currentCard.id} // Forces re-render when card changes
            card={currentCard}
            onReveal={handleReveal}
            onRating={handleRating}
            showAnswer={showAnswer}
          />
        </div>

        {/* Session stats sidebar */}
        <div className="mt-8 max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {sessionStats.uniqueCardsStudied.size}
                </div>
                <div className="text-sm text-gray-600">Unique Cards</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-600">
                  {sessionStats.cardsStudied}
                </div>
                <div className="text-sm text-gray-600">Total Attempts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-success-600">
                  {sessionStats.correctAnswers}
                </div>
                <div className="text-sm text-gray-600">Correct</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {sessionStats.cardsStudied > 0 
                    ? Math.round((sessionStats.correctAnswers / sessionStats.cardsStudied) * 100)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600">Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}