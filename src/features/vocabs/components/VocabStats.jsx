// src/features/vocabs/components/VocabStats.jsx
import { BookOpen, Brain, Clock, Target, TrendingUp, Calendar } from 'lucide-react'

export function VocabStats({ stats }) {
  const memoryStrengthColor = (strength) => {
    if (strength >= 80) return 'text-success-600'
    if (strength >= 60) return 'text-warning-600'
    return 'text-error-600'
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
      {/* Total Words */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <BookOpen className="text-primary-500" size={20} />
          <span className="text-xs text-gray-500">Total</span>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {stats.total_words}
        </div>
        <div className="text-sm text-gray-600">Words</div>
      </div>

      {/* Memory Strength */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <Brain className="text-purple-500" size={20} />
          <span className="text-xs text-gray-500">Average</span>
        </div>
        <div className={`text-2xl font-bold mb-1 ${memoryStrengthColor(stats.avg_memory_strength)}`}>
          {Math.round(stats.avg_memory_strength)}%
        </div>
        <div className="text-sm text-gray-600">Memory</div>
      </div>

      {/* Due Today */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <Clock className="text-warning-500" size={20} />
          <span className="text-xs text-gray-500">Today</span>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {stats.due_today}
        </div>
        <div className="text-sm text-gray-600">Due</div>
      </div>

      {/* Accuracy Rate */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <Target className="text-success-500" size={20} />
          <span className="text-xs text-gray-500">Overall</span>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {Math.round(stats.avg_accuracy * 100)}%
        </div>
        <div className="text-sm text-gray-600">Accuracy</div>
      </div>

      {/* Mastered */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <TrendingUp className="text-success-500" size={20} />
          <span className="text-xs text-gray-500">Strong</span>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {stats.mastered_count}
        </div>
        <div className="text-sm text-gray-600">Mastered</div>
      </div>

      {/* Average Interval */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <Calendar className="text-blue-500" size={20} />
          <span className="text-xs text-gray-500">Average</span>
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">
          {Math.round(stats.avg_interval)}
        </div>
        <div className="text-sm text-gray-600">Days</div>
      </div>
    </div>
  )
}