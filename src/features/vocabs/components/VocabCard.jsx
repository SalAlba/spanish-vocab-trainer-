// src/features/vocabs/components/VocabCard.jsx
import { useState } from 'react'
import { formatDistanceToNow, format, isPast } from 'date-fns'
import { RotateCcw, Eye, EyeOff, Calendar, BarChart3, Clock } from 'lucide-react'
import { CARD_DIRECTIONS } from '../../../constants/cardStates'

export function VocabCard({ vocab, onResetCard }) {
  const [showDetails, setShowDetails] = useState(false)

  const getStatusColor = (state) => {
    switch (state) {
      case 'new': return 'bg-gray-100 text-gray-700'
      case 'learning': return 'bg-warning-100 text-warning-700'
      case 'review': return 'bg-primary-100 text-primary-700'
      case 'relearning': return 'bg-orange-100 text-orange-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getProgressColor = (accuracy) => {
    if (accuracy >= 0.8) return 'bg-success-500'
    if (accuracy >= 0.6) return 'bg-warning-500'
    return 'bg-error-500'
  }

  const getMemoryStrength = (vocab) => {
    const { total_reviews, correct_reviews, interval_days, card_state } = vocab
    
    if (card_state === 'new') return { strength: 0, label: 'Not started' }
    
    const accuracy = total_reviews > 0 ? correct_reviews / total_reviews : 0
    
    if (interval_days >= 30 && accuracy >= 0.8) {
      return { strength: 100, label: 'Long-term memory' }
    } else if (interval_days >= 7 && accuracy >= 0.7) {
      return { strength: 75, label: 'Strong memory' }
    } else if (interval_days >= 3 && accuracy >= 0.6) {
      return { strength: 50, label: 'Medium memory' }
    } else if (accuracy >= 0.5) {
      return { strength: 25, label: 'Weak memory' }
    } else {
      return { strength: 10, label: 'Very weak' }
    }
  }

  const accuracy = vocab.total_reviews > 0 ? vocab.correct_reviews / vocab.total_reviews : 0
  const memoryInfo = getMemoryStrength(vocab)
  const nextReviewDate = new Date(vocab.next_review_date)
  const isOverdue = isPast(nextReviewDate) && vocab.card_state !== 'new'
  const isSpanishToEnglish = vocab.card_direction === CARD_DIRECTIONS.ES_TO_EN

  return (
    <div className="border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      {/* Main Content */}
      <div className="p-4">
        {/* Mobile Layout */}
        <div className="lg:hidden space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="font-semibold text-gray-900 mb-1">
                {vocab.vocabulary.spanish_word}
              </div>
              <div className="text-gray-600 text-sm">
                {vocab.vocabulary.english_translation}
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(vocab.card_state)}`}>
                  {vocab.card_state}
                </span>
                <span className="text-xs text-gray-500">
                  {isSpanishToEnglish ? 'ES→EN' : 'EN→ES'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-gray-400 hover:text-gray-600"
            >
              {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Mobile Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Memory Strength</span>
              <span className="font-medium">{memoryInfo.label}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(accuracy)}`}
                style={{ width: `${memoryInfo.strength}%` }}
              />
            </div>
          </div>

          {/* Mobile Next Review */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Next Review:</span>
            <span className={`font-medium ${isOverdue ? 'text-error-600' : 'text-gray-900'}`}>
              {vocab.card_state === 'new' ? 'Not scheduled' : 
               isOverdue ? 'Overdue' : 
               formatDistanceToNow(nextReviewDate, { addSuffix: true })}
            </span>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4 lg:items-center">
          {/* Spanish Word */}
          <div className="col-span-2">
            <div className="font-semibold text-gray-900">
              {vocab.vocabulary.spanish_word}
            </div>
            <div className="text-xs text-gray-500">
              {isSpanishToEnglish ? 'ES→EN' : 'EN→ES'}
            </div>
          </div>

          {/* English Translation */}
          <div className="col-span-2 text-gray-600">
            {vocab.vocabulary.english_translation}
          </div>

          {/* Status */}
          <div className="col-span-1">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(vocab.card_state)}`}>
              {vocab.card_state}
            </span>
          </div>

          {/* Next Review */}
          <div className="col-span-2">
            <div className={`text-sm ${isOverdue ? 'text-error-600' : 'text-gray-900'}`}>
              {vocab.card_state === 'new' ? 'Not scheduled' : 
               isOverdue ? 'Overdue' : 
               formatDistanceToNow(nextReviewDate, { addSuffix: true })}
            </div>
            {vocab.card_state !== 'new' && (
              <div className="text-xs text-gray-500">
                {format(nextReviewDate, 'MMM d, yyyy')}
              </div>
            )}
          </div>

          {/* Reviews Count */}
          <div className="col-span-1 text-sm text-gray-900">
            {vocab.total_reviews}
          </div>

          {/* Accuracy */}
          <div className="col-span-1 text-sm">
            {vocab.total_reviews > 0 ? `${Math.round(accuracy * 100)}%` : '-'}
          </div>

          {/* Progress */}
          <div className="col-span-2">
            <div className="flex items-center space-x-2">
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(accuracy)}`}
                    style={{ width: `${memoryInfo.strength}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-600 whitespace-nowrap">
                {memoryInfo.label}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="col-span-1">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-gray-400 hover:text-gray-600"
                title="Toggle details"
              >
                {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button
                onClick={() => onResetCard(vocab.id)}
                className="text-gray-400 hover:text-error-600"
                title="Reset progress"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Details */}
      {showDetails && (
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {/* Learning Stats */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 flex items-center">
                <BarChart3 size={16} className="mr-2" />
                Learning Stats
              </h4>
              <div className="space-y-1 text-gray-600">
                <div className="flex justify-between">
                  <span>Total Reviews:</span>
                  <span>{vocab.total_reviews}</span>
                </div>
                <div className="flex justify-between">
                  <span>Correct:</span>
                  <span>{vocab.correct_reviews}</span>
                </div>
                <div className="flex justify-between">
                  <span>Lapses:</span>
                  <span>{vocab.lapse_count}</span>
                </div>
                <div className="flex justify-between">
                  <span>Streak:</span>
                  <span>{vocab.streak_count}</span>
                </div>
              </div>
            </div>

            {/* SRS Details */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Clock size={16} className="mr-2" />
                SRS Details
              </h4>
              <div className="space-y-1 text-gray-600">
                <div className="flex justify-between">
                  <span>Ease Factor:</span>
                  <span>{vocab.ease_factor?.toFixed(2) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Interval:</span>
                  <span>{vocab.interval_days} days</span>
                </div>
                <div className="flex justify-between">
                  <span>Repetitions:</span>
                  <span>{vocab.repetitions}</span>
                </div>
                <div className="flex justify-between">
                  <span>Learning Step:</span>
                  <span>{vocab.learning_step}</span>
                </div>
              </div>
            </div>

            {/* Vocabulary Info */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Calendar size={16} className="mr-2" />
                Word Details
              </h4>
              <div className="space-y-1 text-gray-600">
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span>{vocab.vocabulary.word_type || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Difficulty:</span>
                  <span>Level {vocab.vocabulary.difficulty_level || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frequency:</span>
                  <span>#{vocab.vocabulary.frequency_rank || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Added:</span>
                  <span>{format(new Date(vocab.created_at), 'MMM d, yyyy')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Example Sentences */}
          {(vocab.vocabulary.example_sentence_spanish || vocab.vocabulary.example_sentence_english) && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Example Sentences</h4>
              <div className="space-y-2">
                {vocab.vocabulary.example_sentence_spanish && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Spanish:</span>
                    <span className="ml-2 text-gray-600 italic">"{vocab.vocabulary.example_sentence_spanish}"</span>
                  </div>
                )}
                {vocab.vocabulary.example_sentence_english && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">English:</span>
                    <span className="ml-2 text-gray-600 italic">"{vocab.vocabulary.example_sentence_english}"</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}