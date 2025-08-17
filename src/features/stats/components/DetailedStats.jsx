// src/features/stats/components/DetailedStats.jsx
import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Minus, Calendar, Target, Clock, Award } from 'lucide-react'
import { formatDate, formatDuration } from '../../../lib/utils'

export function DetailedStats({ userStats, performanceMetrics, milestones }) {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly')

  if (!userStats || !performanceMetrics) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    )
  }

  const periods = [
    { key: 'weekly', label: 'This Week' },
    { key: 'monthly', label: 'This Month' },
    { key: 'allTime', label: 'All Time' }
  ]

  const currentPeriodData = performanceMetrics[selectedPeriod]

  const getTrendIcon = (current, previous) => {
    if (current > previous) return <TrendingUp className="text-success-500" size={16} />
    if (current < previous) return <TrendingDown className="text-error-500" size={16} />
    return <Minus className="text-gray-400" size={16} />
  }

  const calculateChange = (current, previous) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%'
    const change = ((current - previous) / previous) * 100
    return `${change >= 0 ? '+' : ''}${Math.round(change)}%`
  }

  return (
    <div className="space-y-6">
      {/* Performance Overview */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {periods.map(period => (
              <option key={period.key} value={period.key}>
                {period.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-primary-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Target className="text-primary-500" size={24} />
            </div>
            <div className="text-2xl font-bold text-primary-700 mb-1">
              {currentPeriodData?.cards_studied || 0}
            </div>
            <div className="text-sm text-gray-600">Cards Studied</div>
          </div>

          <div className="text-center p-4 bg-success-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="text-success-500" size={24} />
            </div>
            <div className="text-2xl font-bold text-success-700 mb-1">
              {currentPeriodData?.accuracy || 0}%
            </div>
            <div className="text-sm text-gray-600">Accuracy Rate</div>
          </div>

          <div className="text-center p-4 bg-warning-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Clock className="text-warning-500" size={24} />
            </div>
            <div className="text-2xl font-bold text-warning-700 mb-1">
              {currentPeriodData?.study_time_hours || 0}h
            </div>
            <div className="text-sm text-gray-600">Study Time</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Calendar className="text-purple-500" size={24} />
            </div>
            <div className="text-2xl font-bold text-purple-700 mb-1">
              {currentPeriodData?.sessions || 0}
            </div>
            <div className="text-sm text-gray-600">Sessions</div>
          </div>
        </div>
      </div>

      {/* Learning Breakdown */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Learning Breakdown</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card States */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-4">Card Distribution</h4>
            <div className="space-y-3">
              {[
                { label: 'New Cards', count: userStats.cards_new, color: 'bg-gray-400', percentage: 0 },
                { label: 'Learning', count: userStats.cards_learning, color: 'bg-warning-400', percentage: 0 },
                { label: 'Review', count: userStats.cards_review, color: 'bg-primary-400', percentage: 0 },
                { label: 'Mastered', count: userStats.cards_mastered, color: 'bg-success-400', percentage: 0 }
              ].map((item, index) => {
                const total = userStats.cards_new + userStats.cards_learning + userStats.cards_review + userStats.cards_mastered
                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0
                
                return (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${item.color}`} />
                      <span className="text-sm text-gray-700">{item.label}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900">{item.count}</div>
                      <div className="text-xs text-gray-500">{percentage}%</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Key Metrics */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-4">Key Metrics</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Reviews</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.total_reviews?.toLocaleString() || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Words Learned</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.total_words_learned?.toLocaleString() || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Current Streak</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.current_streak_days || 0} days
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Best Streak</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.longest_streak_days || 0} days
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">First Study</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.first_study_date ? formatDate(userStats.first_study_date) : 'Not started'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Last Study</span>
                <span className="text-sm font-semibold text-gray-900">
                  {userStats.last_study_date ? formatDate(userStats.last_study_date) : 'Never'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones & Achievements */}
      {milestones && milestones.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Achievements</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {milestones.slice(0, 6).map((milestone, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 ${
                  milestone.achieved
                    ? 'border-success-200 bg-success-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${
                    milestone.achieved ? 'bg-success-100' : 'bg-gray-100'
                  }`}>
                    <Award className={`${
                      milestone.achieved ? 'text-success-600' : 'text-gray-400'
                    }`} size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-medium ${
                      milestone.achieved ? 'text-success-900' : 'text-gray-500'
                    }`}>
                      {milestone.title}
                    </h4>
                    <p className={`text-xs ${
                      milestone.achieved ? 'text-success-700' : 'text-gray-400'
                    }`}>
                      {milestone.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {milestones.length > 6 && (
            <div className="mt-4 text-center">
              <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                View All Achievements ({milestones.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}