// src/features/stats/pages/StatsPage.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { userStatsService } from '../../../services/userStatsService'
import { ArrowLeft, TrendingUp, Clock, Target, Award } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function StatsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [progress, setProgress] = useState([])
  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadStats()
    }
  }, [user])

  const loadStats = async () => {
    try {
      setLoading(true)
      const [userStats, learningProgress, performanceMetrics] = await Promise.all([
        userStatsService.getOrCreateUserStats(user.id),
        userStatsService.getLearningProgress(user.id, 30),
        userStatsService.getPerformanceMetrics(user.id)
      ])
      
      setStats(userStats)
      setProgress(learningProgress)
      setPerformance(performanceMetrics)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Statistics</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-primary-500" size={24} />
              <span className="text-sm text-gray-500">All Time</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {stats?.total_words_learned || 0}
            </div>
            <div className="text-sm text-gray-600">Words Learned</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <Clock className="text-success-500" size={24} />
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {stats?.total_study_time_hours || 0}h
            </div>
            <div className="text-sm text-gray-600">Study Time</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <Target className="text-warning-500" size={24} />
              <span className="text-sm text-gray-500">Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {Math.round((stats?.overall_accuracy_rate || 0) * 100)}%
            </div>
            <div className="text-sm text-gray-600">Success Rate</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <Award className="text-purple-500" size={24} />
              <span className="text-sm text-gray-500">Streak</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {stats?.longest_streak_days || 0}
            </div>
            <div className="text-sm text-gray-600">Best Streak</div>
          </div>
        </div>

        {/* Performance Metrics */}
        {performance && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">This Week</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cards studied:</span>
                  <span className="font-semibold">{performance.weekly.cards_studied}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Accuracy:</span>
                  <span className="font-semibold">{performance.weekly.accuracy}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Study time:</span>
                  <span className="font-semibold">{performance.weekly.study_time_hours}h</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">This Month</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cards studied:</span>
                  <span className="font-semibold">{performance.monthly.cards_studied}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Accuracy:</span>
                  <span className="font-semibold">{performance.monthly.accuracy}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Study time:</span>
                  <span className="font-semibold">{performance.monthly.study_time_hours}h</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">All Time</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cards studied:</span>
                  <span className="font-semibold">{performance.allTime.cards_studied}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Accuracy:</span>
                  <span className="font-semibold">{performance.allTime.accuracy}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Study time:</span>
                  <span className="font-semibold">{performance.allTime.study_time_hours}h</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Card Breakdown */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Card Progress</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600 mb-1">{stats?.cards_new || 0}</div>
              <div className="text-sm text-gray-600">New</div>
            </div>
            <div className="text-center p-4 bg-warning-50 rounded-lg">
              <div className="text-2xl font-bold text-warning-600 mb-1">{stats?.cards_learning || 0}</div>
              <div className="text-sm text-gray-600">Learning</div>
            </div>
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600 mb-1">{stats?.cards_review || 0}</div>
              <div className="text-sm text-gray-600">Review</div>
            </div>
            <div className="text-center p-4 bg-success-50 rounded-lg">
              <div className="text-2xl font-bold text-success-600 mb-1">{stats?.cards_mastered || 0}</div>
              <div className="text-sm text-gray-600">Mastered</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}