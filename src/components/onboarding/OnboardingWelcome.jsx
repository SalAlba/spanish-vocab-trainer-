// src/components/onboarding/OnboardingWelcome.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Target, Zap, Award } from 'lucide-react'

export function OnboardingWelcome({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0)
  const navigate = useNavigate()

  const steps = [
    {
      title: "Welcome to Spanish Vocabulary Trainer!",
      description: "Learn Spanish vocabulary using proven spaced repetition techniques.",
      icon: <BookOpen className="text-primary-500" size={48} />,
      content: (
        <div className="text-center">
          <p className="text-gray-600 mb-6">
            Master Spanish vocabulary efficiently with our scientifically-backed learning system.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-primary-50 rounded-lg">
              <Target className="text-primary-500 mx-auto mb-2" size={24} />
              <h4 className="font-medium text-gray-900">Spaced Repetition</h4>
              <p className="text-sm text-gray-600">Review words just before you forget them</p>
            </div>
            <div className="p-4 bg-success-50 rounded-lg">
              <Zap className="text-success-500 mx-auto mb-2" size={24} />
              <h4 className="font-medium text-gray-900">Fast Learning</h4>
              <p className="text-sm text-gray-600">Learn 10-20 new words per day</p>
            </div>
            <div className="p-4 bg-warning-50 rounded-lg">
              <Award className="text-warning-500 mx-auto mb-2" size={24} />
              <h4 className="font-medium text-gray-900">Track Progress</h4>
              <p className="text-sm text-gray-600">See your learning statistics</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Your First Words Are Ready!",
      description: "We've prepared 10 common Spanish words to get you started.",
      icon: <span className="text-4xl">🚀</span>,
      content: (
        <div className="text-center">
          <p className="text-gray-600 mb-6">
            Your starter vocabulary includes essential words like "hola", "gracias", and "casa".
          </p>
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 mb-6">
            <h4 className="font-medium text-primary-900 mb-2">What's Next?</h4>
            <ul className="text-sm text-primary-700 space-y-1">
              <li>• Study your first 10 vocabulary cards</li>
              <li>• Rate how well you remember each word</li>
              <li>• Build a daily study streak</li>
              <li>• Add more words as you progress</li>
            </ul>
          </div>
        </div>
      )
    }
  ]

  const currentStepData = steps[currentStep]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onComplete?.()
      navigate('/learn')
    }
  }

  const handleSkip = () => {
    onComplete?.()
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {/* Progress indicator */}
          <div className="flex justify-center mb-8">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full mx-1 ${
                  index <= currentStep ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          {/* Icon */}
          <div className="flex justify-center mb-6">
            {currentStepData.icon}
          </div>

          {/* Content */}
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {currentStepData.title}
          </h2>
          
          <p className="text-lg text-gray-600 mb-8">
            {currentStepData.description}
          </p>

          {currentStepData.content}

          {/* Actions */}
          <div className="flex justify-center space-x-4 mt-8">
            <button
              onClick={handleSkip}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium"
            >
              Skip
            </button>
            <button
              onClick={handleNext}
              className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white-xxxxx font-semibold rounded-lg transition-colors"
            >
              {currentStep < steps.length - 1 ? 'Next' : 'Start Learning!'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}