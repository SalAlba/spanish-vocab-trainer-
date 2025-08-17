// src/features/dashboard/components/StudyStreakCard.jsx
import { Flame, Trophy, Calendar } from 'lucide-react'

export function StudyStreakCard({ currentStreak, longestStreak }) {
  const getStreakEmoji = (streak) => {
    if (streak === 0) return '💤'
    if (streak < 3) return '🔥'
    if (streak < 7) return '🚀'
    if (streak < 30) return '⭐'
    return '🏆'
  }

  const getStreakMessage = (streak) => {
    if (streak === 0) return 'Start your streak today!'
    if (streak === 1) return 'Great start! Keep going!'
    if (streak < 7) return 'Building momentum!'
    if (streak < 30) return 'Amazing consistency!'
    return 'Incredible dedication!'
  }

  const getStreakColor = (streak) => {
    if (streak === 0) return 'text-gray-500'
    if (streak < 3) return 'text-orange-500'
    if (streak < 7) return 'text-red-500'
    if (streak < 30) return 'text-purple-500'
    return 'text-yellow-500'
  }

  return (
    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-lg p-6 border border-orange-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Study Streak</h3>
        <Flame className="text-orange-500" size={24} />
      </div>

      {/* Current Streak */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-2">{getStreakEmoji(currentStreak)}</div>
        <div className="text-3xl font-bold text-gray-900 mb-1">
          {currentStreak}
        </div>
        <div className="text-sm text-gray-600 mb-2">
          {currentStreak === 1 ? 'day' : 'days'} in a row
        </div>
        <div className={`text-sm font-medium ${getStreakColor(currentStreak)}`}>
          {getStreakMessage(currentStreak)}
        </div>
      </div>

      {/* Streak Stats */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="text-gray-400" size={16} />
            <span className="text-sm text-gray-600">Current Streak</span>
          </div>
          <span className="text-sm font-semibold text-gray-900">
            {currentStreak} days
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="text-yellow-500" size={16} />
            <span className="text-sm text-gray-600">Longest Streak</span>
          </div>
          <span className="text-sm font-semibold text-gray-900">
            {longestStreak} days
          </span>
        </div>
      </div>

      {/* Progress to next milestone */}
      {currentStreak > 0 && (
        <div className="mt-4 pt-4 border-t border-orange-200">
          <div className="text-xs text-gray-600 mb-2">
            Next milestone
          </div>
          {(() => {
            const milestones = [3, 7, 14, 30, 60, 100, 365]
            const nextMilestone = milestones.find(m => m > currentStreak)
            
            if (!nextMilestone) {
              return (
                <div className="text-sm font-medium text-purple-600">
                  🎉 You've reached the ultimate milestone!
                </div>
              )
            }
            
            const progress = (currentStreak / nextMilestone) * 100
            
            return (
              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>{nextMilestone} days</span>
                  <span>{currentStreak}/{nextMilestone}</span>
                </div>
                <div className="w-full bg-orange-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Motivation */}
      {currentStreak === 0 && (
        <div className="mt-4 pt-4 border-t border-orange-200">
          <div className="text-center">
            <div className="text-sm text-gray-600 mb-2">
              Ready to start your streak?
            </div>
            <div className="text-xs text-gray-500">
              Study just 5 minutes today to begin!
            </div>
          </div>
        </div>
      )}
    </div>
  )
}