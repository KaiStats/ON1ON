import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { InteractiveTutorial } from './InteractiveTutorial'
import { FirstWinExperience } from './FirstWinExperience'

type OnboardingStage = 'tutorial' | 'first-win' | 'complete'

export function EnhancedOnboardingFlow() {
  const [stage, setStage] = useState<OnboardingStage>('tutorial')
  const [loading, setLoading] = useState(true)
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (profile?.onboarding_complete) {
      navigate('/dashboard')
      return
    }

    initializeSampleData()
  }, [profile])

  const initializeSampleData = async () => {
    if (!user || !profile) {
      setLoading(false)
      return
    }

    try {
      await supabase
        .from('user_profiles')
        .update({
          has_uploaded_photos: true,
          has_connected_data: true,
          has_set_goals: true,
          onboarding_started_at: new Date().toISOString()
        } as any)
        .eq('id', user.id)

      setLoading(false)
    } catch (error) {
      console.error('Error initializing sample data:', error)
      setLoading(false)
    }
  }

  const handleTutorialComplete = () => {
    setStage('first-win')
  }

  const handleTutorialSkip = () => {
    completeOnboarding()
  }

  const handleFirstWinContinue = () => {
    completeOnboarding()
  }

  const completeOnboarding = async () => {
    try {
      if (user) {
        await supabase
          .from('user_profiles')
          .update({
            onboarding_complete: true,
            onboarding_completed: true,
            onboarding_completed_at: new Date().toISOString()
          } as any)
          .eq('id', user.id)
      }

      setStage('complete')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error completing onboarding:', error)
      navigate('/dashboard')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Preparing your experience...</p>
        </div>
      </div>
    )
  }

  if (stage === 'tutorial') {
    return (
      <InteractiveTutorial
        onComplete={handleTutorialComplete}
        onSkip={handleTutorialSkip}
      />
    )
  }

  if (stage === 'first-win') {
    return (
      <FirstWinExperience
        userName={profile?.truck_name || 'there'}
        onContinue={handleFirstWinContinue}
      />
    )
  }

  return null
}
