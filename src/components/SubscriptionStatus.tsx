import React from 'react'
import { Crown, AlertCircle } from 'lucide-react'
import { useSubscription } from '../hooks/useSubscription'

export function SubscriptionStatus() {
  const { subscription, loading, getActivePlan, isActive } = useSubscription()

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-gray-200 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    )
  }

  const activePlan = getActivePlan()

  if (!subscription || !activePlan) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center">
        <AlertCircle className="w-5 h-5 text-yellow-600 mr-3" />
        <div>
          <p className="text-yellow-800 font-medium">No Active Plan</p>
          <p className="text-yellow-700 text-sm">Purchase a product to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-lg p-4 flex items-center ${
      isActive() 
        ? 'bg-green-50 border border-green-200' 
        : 'bg-red-50 border border-red-200'
    }`}>
      <Crown className={`w-5 h-5 mr-3 ${
        isActive() ? 'text-green-600' : 'text-red-600'
      }`} />
      <div>
        <p className={`font-medium ${
          isActive() ? 'text-green-800' : 'text-red-800'
        }`}>
          {activePlan}
        </p>
        <p className={`text-sm ${
          isActive() ? 'text-green-700' : 'text-red-700'
        }`}>
          Status: {subscription.subscription_status}
        </p>
      </div>
    </div>
  )
}