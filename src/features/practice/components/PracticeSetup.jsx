// src/features/practice/components/PracticeSetup.jsx
import { useState } from 'react'
import { Zap, Target, Clock, Brain, Shuffle, Filter } from 'lucide-react'

export function PracticeSetup({ availableStats, onStartPractice, loading }) {
  const [selectedMode, setSelectedMode] = useState('quick')
  const [customSettings, setCustomSettings] = useState({
    sessionLength: 20,
    cardStates: ['learning', 'review'],
    difficulties: [1, 2, 3, 4, 5],
    wordTypes: [],
    cardDirections: ['es_to_en', 'en_to_es'],
    srsImpact: 'practice_only'
  })

  const practizeModes = [
    {
      id: 'quick',
      icon: <Zap className="text-yellow-500" size={24} />,
      title: 'Quick Practice',
      description: '20 random cards from your learned vocabulary',
      available: availableStats?.total_cards || 0
    },
    {
      id: 'struggling',
      icon: <Brain className="text-error-500" size={24} />,
      title: 'Focus Areas',
      description: 'Cards with low accuracy or recent lapses',
      available: availableStats?.struggling_cards || 0
    },
    {
      id: 'upcoming',
      icon: <Clock className="text-warning-500" size={24} />,
      title: 'Upcoming Reviews',
      description: 'Cards due in the next 1-3 days',
      available: availableStats?.upcoming_cards || 0
    },
    {
      id: 'recent',
      icon: <Target className="text-success-500" size={24} />,
      title: 'Recent Learning',
      description: 'Cards learned in the past week',
      available: availableStats?.recent_cards || 0
    },
    {
      id: 'random',
      icon: <Shuffle className="text-purple-500" size={24} />,
      title: 'Random Mix',
      description: 'Completely random from all your cards',
      available: availableStats?.total_cards || 0
    },
    {
      id: 'custom',
      icon: <Filter className="text-blue-500" size={24} />,
      title: 'Custom Session',
      description: 'Choose exactly what to study',
      available: availableStats?.total_cards || 0
    }
  ]

  const handleModeSelect = (mode) => {
    setSelectedMode(mode.id)
  }

  const handleStartPractice = () => {
    let settings = {
      mode: selectedMode,
      sessionLength: 20,
      srsImpact: 'practice_only'
    }

    switch (selectedMode) {
      case 'quick':
        settings = {
          ...settings,
          cardStates: ['learning', 'review'],
          randomize: true
        }
        break
      case 'struggling':
        settings = {
          ...settings,
          filterType: 'struggling',
          maxAccuracy: 0.7,
          minLapses: 1
        }
        break
      case 'upcoming':
        settings = {
          ...settings,
          filterType: 'upcoming',
          daysAhead: 3
        }
        break
      case 'recent':
        settings = {
          ...settings,
          filterType: 'recent',
          daysBack: 7
        }
        break
      case 'random':
        settings = {
          ...settings,
          randomize: true
        }
        break
      case 'custom':
        settings = {
          ...settings,
          ...customSettings
        }
        break
    }

    onStartPractice(settings)
  }

  return (
    <div className="space-y-8">
      {/* Mode Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Choose Practice Mode</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {practizeModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => handleModeSelect(mode)}
              disabled={mode.available === 0}
              className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                selectedMode === mode.id
                  ? 'border-primary-500 bg-primary-50'
                  : mode.available === 0
                  ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                {mode.icon}
                <span className={`text-xs px-2 py-1 rounded-full ${
                  mode.available === 0 
                    ? 'bg-gray-200 text-gray-500'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {mode.available} available
                </span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{mode.title}</h4>
              <p className="text-sm text-gray-600">{mode.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Settings */}
      {selectedMode === 'custom' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Custom Practice Settings</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Session Length */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Session Length
              </label>
              <select
                value={customSettings.sessionLength}
                onChange={(e) => setCustomSettings({
                  ...customSettings,
                  sessionLength: Number(e.target.value)
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value={10}>10 cards</option>
                <option value={20}>20 cards</option>
                <option value={30}>30 cards</option>
                <option value={50}>50 cards</option>
              </select>
            </div>

            {/* Card States */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Status
              </label>
              <div className="space-y-2">
                {['learning', 'review', 'relearning'].map(state => (
                  <label key={state} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={customSettings.cardStates.includes(state)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCustomSettings({
                            ...customSettings,
                            cardStates: [...customSettings.cardStates, state]
                          })
                        } else {
                          setCustomSettings({
                            ...customSettings,
                            cardStates: customSettings.cardStates.filter(s => s !== state)
                          })
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700 capitalize">{state}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Difficulty Levels */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Levels
              </label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map(level => (
                  <button
                    key={level}
                    onClick={() => {
                      if (customSettings.difficulties.includes(level)) {
                        setCustomSettings({
                          ...customSettings,
                          difficulties: customSettings.difficulties.filter(d => d !== level)
                        })
                      } else {
                        setCustomSettings({
                          ...customSettings,
                          difficulties: [...customSettings.difficulties, level]
                        })
                      }
                    }}
                    className={`px-3 py-1 rounded text-sm font-medium ${
                      customSettings.difficulties.includes(level)
                        ? 'bg-primary-500 text-white-xxxxx'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* SRS Impact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Impact on Review Schedule
              </label>
              <select
                value={customSettings.srsImpact}
                onChange={(e) => setCustomSettings({
                  ...customSettings,
                  srsImpact: e.target.value
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="practice_only">Practice Only (No Impact)</option>
                <option value="light_tracking">Light Tracking (Accuracy Only)</option>
                <option value="full_review">Full Review (Affects Schedule)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Practice Settings Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Practice Settings</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-1">Mode</h4>
            <p className="text-sm text-blue-700">
              {practizeModes.find(m => m.id === selectedMode)?.title}
            </p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900 mb-1">Session Length</h4>
            <p className="text-sm text-green-700">
              {selectedMode === 'custom' ? customSettings.sessionLength : 20} cards
            </p>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-900 mb-1">SRS Impact</h4>
            <p className="text-sm text-purple-700">Practice Only</p>
          </div>
        </div>

        <button
          onClick={handleStartPractice}
          disabled={loading || (selectedMode === 'custom' && customSettings.cardStates.length === 0)}
          className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white-xxxxx font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
        >
          {loading ? 'Preparing Practice...' : 'Start Practice Session'}
        </button>
      </div>
    </div>
  )
}