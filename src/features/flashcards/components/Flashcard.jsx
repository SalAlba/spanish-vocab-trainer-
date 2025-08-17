// src/features/flashcards/components/Flashcard.jsx
import { useState } from 'react'
import { CARD_DIRECTIONS } from '../../../constants/cardStates'
import { RotateCcw } from 'lucide-react'

export function Flashcard({ card, onReveal, onRating, showAnswer = false }) {
  const [isFlipped, setIsFlipped] = useState(showAnswer)
  const [startTime] = useState(Date.now())

  const isSpanishToEnglish = card.card_direction === CARD_DIRECTIONS.ES_TO_EN
  const frontText = isSpanishToEnglish ? card.vocabulary.spanish_word : card.vocabulary.english_translation
  const backText = isSpanishToEnglish ? card.vocabulary.english_translation : card.vocabulary.spanish_word
  const frontLanguage = isSpanishToEnglish ? 'Spanish' : 'English'
  const backLanguage = isSpanishToEnglish ? 'English' : 'Spanish'

  const handleReveal = () => {
    if (!isFlipped) {
      setIsFlipped(true)
      const responseTime = Date.now() - startTime
      onReveal?.(responseTime)
    }
  }

  const handleRating = (quality) => {
    const responseTime = Date.now() - startTime
    onRating(quality, responseTime)
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4">
          <div className="flex items-center justify-between text-white-xxxxx">
            <div className="text-sm font-medium">
              {frontLanguage} → {backLanguage}
            </div>
            <div className="flex items-center space-x-2 text-xs">
              <span className="bg-white/20 px-2 py-1 rounded">
                {card.vocabulary.word_type || 'word'}
              </span>
              {card.vocabulary.difficulty_level && (
                <span className="bg-white/20 px-2 py-1 rounded">
                  Level {card.vocabulary.difficulty_level}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-8 min-h-[300px] flex flex-col justify-center">
          {/* Front Side */}
          <div className="text-center mb-8">
            <div className="text-4xl font-bold text-gray-900 mb-4">
              {frontText}
            </div>
            {!isFlipped && (
              <div className="text-gray-500 text-lg">
                Tap to reveal the {backLanguage} translation
              </div>
            )}
          </div>

          {/* Back Side */}
          {isFlipped && (
            <div className="text-center border-t border-gray-200 pt-6">
              <div className="text-3xl font-semibold text-primary-700 mb-4">
                {backText}
              </div>
              
              {/* Example Sentences */}
              {card.vocabulary.example_sentence_spanish && card.vocabulary.example_sentence_english && (
                <div className="bg-gray-50 rounded-lg p-4 mt-6 text-left">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Example:</h4>
                  <p className="text-gray-800 mb-2 italic">
                    "{isSpanishToEnglish ? card.vocabulary.example_sentence_spanish : card.vocabulary.example_sentence_english}"
                  </p>
                  <p className="text-gray-600 text-sm">
                    "{isSpanishToEnglish ? card.vocabulary.example_sentence_english : card.vocabulary.example_sentence_spanish}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          {!isFlipped ? (
            <button
              onClick={handleReveal}
              className="w-full bg-primary-500 hover:bg-primary-600 text-white-xxxxx font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              Show Answer
            </button>
          ) : (
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                How well did you remember this word?
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleRating(0)}
                  className="bg-error-500 hover:bg-error-600 text-white-xxxxx font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Again
                  <div className="text-xs opacity-75 mt-1">Forgot it</div>
                </button>
                <button
                  onClick={() => handleRating(1)}
                  className="bg-warning-500 hover:bg-warning-600 text-white-xxxxx font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Hard
                  <div className="text-xs opacity-75 mt-1">Difficult</div>
                </button>
                <button
                  onClick={() => handleRating(2)}
                  className="bg-primary-500 hover:bg-primary-600 text-white-xxxxx font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Good
                  <div className="text-xs opacity-75 mt-1">Some effort</div>
                </button>
                <button
                  onClick={() => handleRating(3)}
                  className="bg-success-500 hover:bg-success-600 text-white-xxxxx font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Easy
                  <div className="text-xs opacity-75 mt-1">Too easy</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card Progress Info */}
      <div className="mt-4 text-center text-sm text-gray-500">
        <div className="flex justify-center space-x-4">
          <span>State: {card.card_state}</span>
          <span>Reviews: {card.total_reviews}</span>
          <span>Accuracy: {card.total_reviews > 0 ? Math.round((card.correct_reviews / card.total_reviews) * 100) : 0}%</span>
        </div>
      </div>
    </div>
  )
}