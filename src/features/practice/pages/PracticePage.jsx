// src/features/practice/pages/PracticePage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { PracticeSetup } from '../components/PracticeSetup'
import { PracticeSession } from '../components/PracticeSession'
import { practiceService } from '../../../services/practiceService'
import { ArrowLeft, Zap, Target, Clock, Brain } from 'lucide-react'

export function PracticePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [practiceMode, setPracticeMode] = useState('setup') // 'setup' | 'studying'
  const [practiceCards, setPracticeCards] = useState([])
  const [practiceSettings, setPracticeSettings] = useState(null)
  const [availableStats, setAvailableStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadAvailableCards()
    }
  }, [user])

  const loadAvailableCards = async () => {
    try {
      setLoading(true)
      const stats = await practiceService.getAvailableCardsStats(user.id)
      setAvailableStats(stats)
    } catch (error) {
      console.error('Error loading available cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartPractice = async (settings) => {
    try {
        console.log('settings  ',settings);
        
      setLoading(true)
      const cards = await practiceService.getPracticeCards(user.id, settings)
      
      if (cards.length === 0) {
        alert('No cards available for the selected criteria. Try different settings.')
        return
      }

      setPracticeCards(cards)
      setPracticeSettings(settings)
      setPracticeMode('studying')
    } catch (error) {
      console.error('Error starting practice:', error)
      alert('Failed to start practice session')
    } finally {
      setLoading(false)
    }
  }

  const handlePracticeComplete = (sessionStats) => {
    setPracticeMode('setup')
    setPracticeCards([])
    setPracticeSettings(null)
    // Optionally show completion modal or stats
  }

  const handleBackToDashboard = () => {
    navigate('/dashboard')
  }

  if (loading && practiceMode === 'setup') {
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
            <div className="flex items-center space-x-4">
              <button
                onClick={practiceMode === 'studying' ? () => setPracticeMode('setup') : handleBackToDashboard}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center space-x-2">
                <Zap className="text-yellow-500" size={24} />
                <h1 className="text-xl font-semibold text-gray-900">Practice Session</h1>
              </div>
            </div>
            
            {practiceMode === 'setup' && (
              <div className="text-sm text-gray-600">
                Extra study • No impact on review schedule
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {practiceMode === 'setup' ? (
          <>
            {/* Welcome Section */}
            <div className="mb-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-6 text-white-xxxxx">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Ready for Extra Practice? ⚡</h2>
                  <p className="text-yellow-100 mb-4">
                    Study additional cards without affecting your review schedule. Perfect for when you have extra time!
                  </p>
                </div>
                <div className="text-6xl">🧠</div>
              </div>
            </div>

            {/* Available Cards Overview */}
            {availableStats && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Available for Practice</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl shadow-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Target className="text-primary-500" size={20} />
                      <span className="text-xs text-gray-500">Total</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {availableStats.total_cards}
                    </div>
                    <div className="text-sm text-gray-600">Cards Available</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="text-warning-500" size={20} />
                      <span className="text-xs text-gray-500">Upcoming</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {availableStats.upcoming_cards}
                    </div>
                    <div className="text-sm text-gray-600">Due Soon</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Brain className="text-error-500" size={20} />
                      <span className="text-xs text-gray-500">Struggling</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {availableStats.struggling_cards}
                    </div>
                    <div className="text-sm text-gray-600">Low Accuracy</div>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Target className="text-success-500" size={20} />
                      <span className="text-xs text-gray-500">Recent</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {availableStats.recent_cards}
                    </div>
                    <div className="text-sm text-gray-600">This Week</div>
                  </div>
                </div>
              </div>
            )}

            {/* Practice Setup */}
            <PracticeSetup
              availableStats={availableStats}
              onStartPractice={handleStartPractice}
              loading={loading}
            />
          </>
        ) : (
          <PracticeSession
            cards={practiceCards}
            settings={practiceSettings}
            onComplete={handlePracticeComplete}
            onEnd={() => setPracticeMode('setup')}
          />
        )}
      </main>
    </div>
  )
}