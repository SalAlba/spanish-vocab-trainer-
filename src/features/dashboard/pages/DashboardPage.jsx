// src/features/dashboard/pages/DashboardPage.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { userStatsService } from '../../../services/userStatsService'
import { userCardsService } from '../../../services/userCardsService'
import { StatsCard } from '../components/StatsCard'
import { ProgressOverview } from '../components/ProgressOverview'
import { StudyStreakCard } from '../components/StudyStreakCard'
import { BookOpen, RefreshCw, BarChart3, Settings, Play, Clock, List } from 'lucide-react'

export function DashboardPage() {
  const { user, signOut } = useAuth()
  const [stats, setStats] = useState(null)
  const [todayStats, setTodayStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isFirstTime, setIsFirstTime] = useState(false)

  useEffect(() => {
    console.log('Dashboard loading again and again ====================================');
    console.log(user);
    console.log('====================================');
    
    
    if (user) {
      loadDashboardData()
    }
  }, [user])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [userStats, todayData] = await Promise.all([
        userStatsService.getOrCreateUserStats(user.id),
        userCardsService.getTodayStats(user.id)
      ])
      
      setStats(userStats)
      setTodayStats(todayData)
      
      // Check if this is a first-time user (no study history)
      setIsFirstTime(!userStats.first_study_date)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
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
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome back, {user?.email}</span>
              <button
                onClick={signOut}
                className="text-gray-500 hover:text-gray-700 text-sm font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* First-time user welcome */}
        {isFirstTime && (
          <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white-xxxxx">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">¡Bienvenido! Welcome to Spanish Learning! 🎉</h2>
                <p className="text-blue-100 mb-4">
                  Your account is set up and ready. We've prepared starter vocabulary cards to get you started!
                </p>
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  <BookOpen size={20} />
                  Start Your First Lesson
                </Link>
              </div>
              <div className="text-6xl">🚀</div>
            </div>
          </div>
        )}

        {/* Welcome Message & Quick Actions */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white-xxxxx">
            <h2 className="text-2xl font-bold mb-2">
              {isFirstTime ? '¡Hola! Ready to start learning Spanish?' : '¡Hola! Ready to learn Spanish?'}
            </h2>
            <p className="text-primary-100 mb-4">
              {isFirstTime 
                ? 'Begin your Spanish journey with proven spaced repetition techniques!'
                : 'Keep your streak going and master new vocabulary today!'
              }
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/learn"
                className="bg-white text-primary-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors inline-flex items-center gap-2"
              >
                <BookOpen size={18} />
                {isFirstTime ? 'Start Learning' : 'Learn New Words'}
              </Link>
              {!isFirstTime && (
                <Link
                  to="/review"
                  className="bg-primary-400 text-white-xxxxx px-4 py-2 rounded-lg font-medium hover:bg-primary-300 transition-colors inline-flex items-center gap-2"
                >
                  <RefreshCw size={18} />
                  Review Cards
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Today's Progress */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatsCard
              title="New Cards"
              value={todayStats?.new_cards_learned || 0}
              target={10}
              icon={<BookOpen className="text-success-500" size={20} />}
              color="success"
            />
            <StatsCard
              title="Cards Reviewed"
              value={todayStats?.cards_reviewed || 0}
              icon={<RefreshCw className="text-primary-500" size={20} />}
              color="primary"
            />
            <StatsCard
              title="Accuracy"
              value={todayStats?.accuracy_rate ? `${Math.round(todayStats.accuracy_rate * 100)}%` : '0%'}
              icon={<BarChart3 className="text-warning-500" size={20} />}
              color="warning"
            />
            <StatsCard
              title="Study Time"
              value={todayStats?.study_time_minutes ? `${todayStats.study_time_minutes}m` : '0m'}
              icon={<Clock className="text-purple-500" size={20} />}
              color="purple"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Overview */}
            <ProgressOverview stats={stats} />

            {/* Study Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  to="/learn"
                  className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 group-hover:text-primary-700">
                        Learn New Words
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Add new vocabulary to your collection
                      </p>
                    </div>
                    <Play className="text-gray-400 group-hover:text-primary-500" size={20} />
                  </div>
                </Link>

                <Link
                  to="/review"
                  className="p-4 border border-gray-200 rounded-lg hover:border-success-300 hover:bg-success-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 group-hover:text-success-700">
                        Review Cards
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {todayStats?.due_cards || 0} cards due for review
                      </p>
                    </div>
                    <RefreshCw className="text-gray-400 group-hover:text-success-500" size={20} />
                  </div>
                </Link>

                <Link
                  to="/practice"
                  className="p-4 border border-gray-200 rounded-lg hover:border-success-300 hover:bg-success-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 group-hover:text-success-700">
                        Practice
                      </h4>
                    </div>
                    <RefreshCw className="text-gray-400 group-hover:text-success-500" size={20} />
                  </div>
                </Link>

                <Link
                  to="/stats"
                  className="p-4 border border-gray-200 rounded-lg hover:border-warning-300 hover:bg-warning-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 group-hover:text-warning-700">
                        View Statistics
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Track your learning progress
                      </p>
                    </div>
                    <BarChart3 className="text-gray-400 group-hover:text-warning-500" size={20} />
                  </div>
                </Link>

                <Link
                  to="/vocabs"
                  className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Vocabs</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        My Vocabulary
                      </p>
                    </div>
                    <List className="text-gray-400" size={20} />
                  </div>
                </Link>

                <Link
                  to="/settings"
                  className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Settings</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Customize your learning experience
                      </p>
                    </div>
                    <Settings className="text-gray-400" size={20} />
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Study Streak */}
            <StudyStreakCard 
              currentStreak={stats?.current_streak_days || 0}
              longestStreak={stats?.longest_streak_days || 0}
            />

            {/* Card Breakdown */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Cards</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">New</span>
                  <span className="text-sm font-medium text-gray-900">
                    {stats?.cards_new || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Learning</span>
                  <span className="text-sm font-medium text-warning-600">
                    {stats?.cards_learning || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Review</span>
                  <span className="text-sm font-medium text-primary-600">
                    {stats?.cards_review || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Mastered</span>
                  <span className="text-sm font-medium text-success-600">
                    {stats?.cards_mastered || 0}
                  </span>
                </div>
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Total</span>
                    <span className="text-sm font-bold text-gray-900">
                      {(stats?.cards_new || 0) + (stats?.cards_learning || 0) + 
                       (stats?.cards_review || 0) + (stats?.cards_mastered || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}