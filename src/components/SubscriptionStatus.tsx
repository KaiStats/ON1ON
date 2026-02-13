import { Crown, AlertCircle, Sparkles, Loader2 } from 'lucide-react'
import { useSubscription } from '../hooks/useSubscription'

export function SubscriptionStatus() {
  const { subscription, loading, getActivePlan, isActive } = useSubscription()

  if (loading) {
    return (
      <div className="bg-vegas-dark-deep rounded-xl border border-vegas-neon-cyan/20 p-4">
        <div className="flex items-center space-x-4">
          <Loader2 className="w-8 h-8 text-vegas-neon-cyan animate-spin" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-700/50 rounded w-3/4 animate-pulse"></div>
            <div className="h-3 bg-gray-700/50 rounded w-1/2 animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  const activePlan = getActivePlan()

  if (!subscription || !activePlan) {
    return (
      <div className="bg-gradient-to-br from-vegas-dark-deep to-vegas-dark border-2 border-vegas-neon-pink/30 rounded-xl p-4 flex items-start gap-3 shadow-lg">
        <AlertCircle className="w-6 h-6 text-vegas-neon-pink mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-white font-bold text-lg mb-1">No Active Subscription</p>
          <p className="text-gray-400 text-sm">Choose a plan to unlock revenue opportunities</p>
        </div>
      </div>
    )
  }

  const status = subscription.status || 'unknown'
  const isActiveSubscription = isActive()

  return (
    <div className={`rounded-xl p-4 flex items-start gap-4 border-2 transition-all ${
      isActiveSubscription
        ? 'bg-gradient-to-br from-vegas-dark-deep to-vegas-dark border-vegas-neon-green shadow-neon-green'
        : 'bg-gradient-to-br from-vegas-dark-deep to-vegas-dark border-vegas-neon-pink shadow-neon-pink'
    }`}>
      <div className={`p-2 rounded-full ${
        isActiveSubscription
          ? 'bg-vegas-neon-green/20'
          : 'bg-vegas-neon-pink/20'
      }`}>
        {isActiveSubscription ? (
          <Crown className="w-6 h-6 text-vegas-neon-green" />
        ) : (
          <Sparkles className="w-6 h-6 text-vegas-neon-pink" />
        )}
      </div>
      <div className="flex-1">
        <p className={`font-bold text-lg mb-1 ${
          isActiveSubscription ? 'text-white' : 'text-gray-300'
        }`}>
          {activePlan} Plan
        </p>
        <p className={`text-sm capitalize ${
          isActiveSubscription ? 'text-vegas-neon-green' : 'text-vegas-neon-pink'
        }`}>
          {status === 'active' && '✓ Active'}
          {status === 'trialing' && '⏱️ Trial Active'}
          {status === 'past_due' && '⚠️ Payment Due'}
          {status === 'canceled' && '✕ Canceled'}
          {!['active', 'trialing', 'past_due', 'canceled'].includes(status) && `Status: ${status}`}
        </p>
        {subscription.current_period_end && (
          <p className="text-gray-400 text-xs mt-1">
            {status === 'active' || status === 'trialing'
              ? `Renews ${new Date(subscription.current_period_end * 1000).toLocaleDateString()}`
              : `Ended ${new Date(subscription.current_period_end * 1000).toLocaleDateString()}`}
          </p>
        )}
      </div>
    </div>
  )
}

export default SubscriptionStatus
