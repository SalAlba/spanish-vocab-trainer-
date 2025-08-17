// src/features/flashcards/components/RatingButtons.jsx
import { QUALITY_RATINGS } from '../../../constants/srs'
import { SRSAlgorithm } from '../../../lib/srsAlgorithm'

export function RatingButtons({ card, onRating, settings, disabled = false }) {
  const srs = new SRSAlgorithm(settings)

  const ratings = [
    {
      quality: QUALITY_RATINGS.AGAIN,
      label: 'Again',
      description: 'Forgot it',
      color: 'error',
      classes: 'bg-error-500 hover:bg-error-600 text-white-xxxxx'
    },
    {
      quality: QUALITY_RATINGS.HARD,
      label: 'Hard',
      description: 'Difficult',
      color: 'warning',
      classes: 'bg-warning-500 hover:bg-warning-600 text-white-xxxxx'
    },
    {
      quality: QUALITY_RATINGS.GOOD,
      label: 'Good',
      description: 'Some effort',
      color: 'primary',
      classes: 'bg-primary-500 hover:bg-primary-600 text-white-xxxxx'
    },
    {
      quality: QUALITY_RATINGS.EASY,
      label: 'Easy',
      description: 'Too easy',
      color: 'success',
      classes: 'bg-success-500 hover:bg-success-600 text-white-xxxxx'
    }
  ]

  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-gray-600">
        How well did you remember this word?
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        {ratings.map((rating) => {
          const nextInterval = srs.getNextIntervalPreview(card, rating.quality)
          
          return (
            <button
              key={rating.quality}
              onClick={() => onRating(rating.quality)}
              disabled={disabled}
              className={`${rating.classes} disabled:opacity-50 disabled:cursor-not-allowed font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl`}
            >
              <div className="flex flex-col items-center">
                <span className="text-lg font-semibold">{rating.label}</span>
                <span className="text-xs opacity-75">{rating.description}</span>
                <span className="text-xs opacity-75 mt-1">Next: {nextInterval}</span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-xs text-gray-400 mt-4">
        <p>Keyboard shortcuts: 1 (Again) • 2 (Hard) • 3 (Good) • 4 (Easy)</p>
      </div>
    </div>
  )
}