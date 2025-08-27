// src/features/practice/components/PracticeSession.jsx
import { useState, useEffect, useCallback } from 'react'
import { Flashcard } from '../../flashcards/components/Flashcard'
import { X, Zap, RotateCcw } from 'lucide-react'

export function PracticeSession({ cards, settings, onComplete, onEnd }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [sessionStats, setSessionStats] = useState({
    cardsStudied: 0,
    correctAnswers: 0,
    startTime: Date.now(),
    totalResponseTime: 0,
    practiceData: []
  })
  const [isCompleted, setIsCompleted] = useState(false)

  const currentCard = cards[currentCardIndex]
  const progress = cards.length > 0 ? ((currentCardIndex + 1) / cards.length) * 100 : 0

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
    
    // Record practice data
    const practiceEntry = {
      cardId: currentCard.id,
      vocabularyId: currentCard.vocabulary_id,
      quality,
      wasCorrect,
      responseTime,
      timestamp: Date.now()
    }

    // Update session stats
    setSessionStats(prev => ({
      ...prev,
      cardsStudied: prev.cardsStudied + 1,
      correctAnswers: prev.correctAnswers + (wasCorrect ? 1 : 0),
      totalResponseTime: prev.totalResponseTime + responseTime,
      practiceData: [...prev.practiceData, practiceEntry]
    }))

    // Move to next card or complete session
    if (currentCardIndex + 1 >= cards.length) {
      completeSession()
    } else {
      // First reset the answer state, then move to next card
      setShowAnswer(false)
      setCurrentCardIndex(prev => prev + 1)
    }
  }, [currentCard, currentCardIndex, cards.length])

  const completeSession = () => {
    setIsCompleted(true)
    const endTime = Date.now()
    const finalStats = {
      ...sessionStats,
      cardsStudied: sessionStats.cardsStudied + 1,
      endTime,
      totalTime: endTime - sessionStats.startTime,
      averageResponseTime: sessionStats.totalResponseTime / (sessionStats.cardsStudied + 1),
      accuracy: sessionStats.correctAnswers / (sessionStats.cardsStudied + 1),
      mode: settings.mode,
      srsImpact: settings.srsImpact
    }
    onComplete?.(finalStats)
  }

  const handleEndSession = () => {
    onEnd?.()
  }

  const handleRestartSession = () => {
    setCurrentCardIndex(0)
    setShowAnswer(false)
    setSessionStats({
      cardsStudied: 0,
      correctAnswers: 0,
      startTime: Date.now(),
      totalResponseTime: 0,
      practiceData: []
    })
    setIsCompleted(false)
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🤔</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No cards available for practice
          </h2>
          <p className="text-gray-600 mb-6">
            Try different practice settings or add more vocabulary to your collection.
          </p>
          <button
            onClick={handleEndSession}
            className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-lg font-medium"
          >
            Back to Setup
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
            <div className="mb-4">
              <Zap className="text-yellow-500 mx-auto" size={48} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Practice Complete! ⚡
            </h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cards practiced:</span>
                <span className="font-semibold">{sessionStats.cardsStudied}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Accuracy:</span>
                <span className="font-semibold">{accuracy}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Practice time:</span>
                <span className="font-semibold">{studyTimeMinutes}m</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Correct answers:</span>
                <span className="font-semibold text-success-600">
                  {sessionStats.correctAnswers}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-blue-900 mb-1">Practice Mode</h4>
              <p className="text-sm text-blue-700">
                This session did not affect your review schedule. Great extra practice!
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleRestartSession}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                Practice Again
              </button>
              
              <button
                onClick={handleEndSession}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium transition-colors"
              >
                Back to Setup
              </button>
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
              <Zap className="text-yellow-500" size={20} />
              <h1 className="text-xl font-semibold text-gray-900">
                Practice Session
              </h1>
              <span className="text-sm text-gray-500">
                {currentCardIndex + 1} of {cards.length}
              </span>
            </div>
            
            <button
              onClick={handleEndSession}
              className="text-gray-500 hover:text-gray-700 p-2 rounded-md"
              title="End practice"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Progress bar */}
          <div className="h-1 bg-gray-200">
            <div 
              className="h-full bg-yellow-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Practice Mode Indicator */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
            <Zap size={16} />
            <span>Practice Mode • No impact on review schedule</span>
          </div>
        </div>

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
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {sessionStats.cardsStudied}
                </div>
                <div className="text-sm text-gray-600">Practiced</div>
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