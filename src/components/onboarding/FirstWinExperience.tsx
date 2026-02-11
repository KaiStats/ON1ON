import { useState, useEffect } from 'react'
import { TrendingUp, DollarSign, ArrowRight, Check, Sparkles } from 'lucide-react'
import { getSampleWin } from '../../lib/onboarding/sampleDataGenerator'

interface FirstWinExperienceProps {
  userName: string
  onContinue: () => void
}

export function FirstWinExperience({ userName, onContinue }: FirstWinExperienceProps) {
  const [revealed, setRevealed] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const win = getSampleWin()

  useEffect(() => {
    const timer = setTimeout(() => {
      setRevealed(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handleAccept = () => {
    setCelebrating(true)
    setTimeout(() => {
      onContinue()
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-green-600 mb-4 shadow-lg animate-bounce-slow">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Great News, {userName}!
          </h1>
          <p className="text-xl text-gray-600">
            We found your first revenue opportunity
          </p>
        </div>

        <div className={`bg-white rounded-2xl shadow-2xl border-2 border-green-200 overflow-hidden transition-all duration-700 ${revealed ? 'animate-slide-up' : 'opacity-0'}`}>
          {celebrating && (
            <div className="absolute inset-0 flex items-center justify-center bg-green-500/90 z-10 animate-fade-in">
              <div className="text-center text-white">
                <Check className="w-24 h-24 mx-auto mb-4 animate-scale-in" />
                <h2 className="text-3xl font-bold">Quick Win Accepted!</h2>
                <p className="text-lg mt-2">Let's continue to your dashboard</p>
              </div>
            </div>
          )}

          <div className="bg-gradient-to-r from-green-500 to-green-600 p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                {win.title}
              </h2>
            </div>
            <p className="text-green-50 text-lg">
              {win.description}
            </p>
          </div>

          <div className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-blue-900">Revenue Impact</h3>
                </div>
                <p className="text-3xl font-bold text-blue-600">
                  +${win.potential_monthly_revenue.toLocaleString()}
                </p>
                <p className="text-sm text-blue-700 mt-1">per month</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold text-green-900">Effort Level</h3>
                </div>
                <p className="text-lg font-bold text-green-600">
                  {win.effort}
                </p>
                <p className="text-sm text-green-700 mt-1">{win.timeframe}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">Action Required:</h3>
              <p className="text-gray-700 leading-relaxed">
                {win.action}
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={onContinue}
                className="flex-1 px-6 py-4 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg font-semibold transition-colors hover:bg-gray-50"
              >
                View All Opportunities
              </button>
              <button
                onClick={handleAccept}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 active:scale-95"
              >
                <span>Accept This Win</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <p className="text-center text-sm text-gray-500">
              This is just one of many opportunities we've identified for your business
            </p>
          </div>
        </div>

        <div className="mt-8 text-center animate-fade-in-delayed">
          <p className="text-gray-600">
            Total time to first win: <span className="font-bold text-green-600">Under 30 seconds</span>
          </p>
        </div>
      </div>
    </div>
  )
}
