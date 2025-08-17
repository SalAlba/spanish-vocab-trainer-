// src/features/dashboard/components/ProgressOverview.jsx
import { TrendingUp, BookOpen, RefreshCw, Award } from 'lucide-react'

export function ProgressOverview({ stats }) {
  if (!stats) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            <div className="h-3 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    )
  }

  const totalCards = (stats.cards_new || 0) + (stats.cards_learning || 0) + 
                    (stats.cards_review || 0) + (stats.cards_mastered || 0)
  
  const learningProgress = totalCards > 0 
    ? Math.round(((stats.cards_review || 0) + (stats.cards_mastered || 0)) / totalCards * 100)
    : 0

  const accuracyPercentage = Math.round((stats.overall_accuracy_rate || 0) * 100)

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Learning Progress</h3>
      
      {/* Overall Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm text-gray-600">{learningProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${learningProgress}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {stats.cards_review + stats.cards_mastered} of {totalCards} words in review or mastered
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="flex justify-center mb-2">
            <BookOpen className="text-primary-500" size={20} />
          </div>
          <div className="text-xl font-bold text-gray-900">{stats.total_words_learned || 0}</div>
          <div className="text-xs text-gray-600">Words Learned</div>
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-2">
            <TrendingUp className="text-success-500" size={20} />
          </div>
          <div className="text-xl font-bold text-gray-900">{accuracyPercentage}%</div>
          <div className="text-xs text-gray-600">Accuracy</div>
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-2">
            <RefreshCw className="text-warning-500" size={20} />
          </div>
          <div className="text-xl font-bold text-gray-900">{stats.total_reviews || 0}</div>
          <div className="text-xs text-gray-600">Total Reviews</div>
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-2">
            <Award className="text-purple-500" size={20} />
          </div>
          <div className="text-xl font-bold text-gray-900">{stats.total_study_time_hours || 0}h</div>
          <div className="text-xs text-gray-600">Study Time</div>
        </div>
      </div>

      {/* Card Distribution */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Card Distribution</h4>
        <div className="space-y-2">
          {[
            { label: 'New', count: stats.cards_new || 0, color: 'bg-gray-400' },
            { label: 'Learning', count: stats.cards_learning || 0, color: 'bg-warning-500' },
            { label: 'Review', count: stats.cards_review || 0, color: 'bg-primary-500' },
            { label: 'Mastered', count: stats.cards_mastered || 0, color: 'bg-success-500' }
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="text-sm text-gray-600">{item.label}</span>
              </div>
              <span className="text-sm font-medium text-gray-900">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}