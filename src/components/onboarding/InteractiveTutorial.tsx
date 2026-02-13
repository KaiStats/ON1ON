import { useState } from 'react'
import { X, ArrowRight, Check, Sparkles, TrendingUp, Target } from 'lucide-react'

interface TutorialStep {
  id: number
  icon: React.ElementType
  title: string
  description: string
  action?: string
}

interface InteractiveTutorialProps {
  onComplete: () => void
  onSkip: () => void
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 1,
    icon: Sparkles,
    title: 'Welcome to Your Revenue Dashboard',
    description: "We've analyzed your market and pre-loaded insights. Your AI advisor has already identified opportunities to increase revenue by up to 50%.",
    action: 'View My Opportunities'
  },
  {
    id: 2,
    icon: TrendingUp,
    title: 'See Your First Quick Win',
    description: 'Based on competitor pricing, you can increase revenue by $800/month with a simple menu price adjustment. No risk, all reward.',
    action: 'Show Me How'
  },
  {
    id: 3,
    icon: Target,
    title: 'Take Action When Ready',
    description: 'Browse your personalized recommendations, track progress, and implement changes at your own pace. Your AI advisor learns as you go.',
    action: 'Get Started'
  }
]

export function InteractiveTutorial({ onComplete, onSkip }: InteractiveTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  const step = tutorialSteps[currentStep]
  const Icon = step.icon
  const isLastStep = currentStep === tutorialSteps.length - 1

  const handleNext = () => {
    if (isLastStep) {
      setIsVisible(false)
      onComplete()
    } else {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handleSkip = () => {
    setIsVisible(false)
    onSkip()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full animate-slide-up">
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
          aria-label="Skip tutorial"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
              <Icon className="w-10 h-10 text-white" />
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              {step.title}
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              {step.description}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 mb-6">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? 'w-8 bg-blue-600'
                    : index < currentStep
                    ? 'w-2 bg-green-500'
                    : 'w-2 bg-gray-300'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSkip}
              className="flex-1 px-6 py-4 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg font-semibold transition-colors hover:bg-gray-50"
            >
              Skip Tutorial
            </button>
            <button
              onClick={handleNext}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 active:scale-95"
            >
              {isLastStep ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>{step.action}</span>
                </>
              ) : (
                <>
                  <span>{step.action}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-4">
            Step {currentStep + 1} of {tutorialSteps.length}
          </p>
        </div>
      </div>
    </div>
  )
}
