import React, { useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { StripeProduct, formatPrice } from '../stripe-config'
import { createCheckoutSession } from '../lib/stripe'
import { useAuth } from '../hooks/useAuth'

interface ProductCardProps {
  product: StripeProduct
  featured?: boolean
}

export function ProductCard({ product, featured = false }: ProductCardProps) {
  const { session } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePurchase = async () => {
    if (!session) {
      window.location.href = '/login'
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { url } = await createCheckoutSession(
        {
          price_id: product.priceId,
          success_url: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: window.location.href,
          mode: product.mode,
        },
        session.access_token
      )

      window.location.href = url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg p-8 relative ${featured ? 'ring-2 ring-blue-500 scale-105' : ''}`}>
      {featured && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h3>
        <div className="text-4xl font-bold text-blue-600 mb-4">
          {formatPrice(product.price, product.currency)}
        </div>
        <p className="text-gray-600">{product.description}</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handlePurchase}
        disabled={loading}
        className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
          featured
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
        } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center`}
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Check className="w-5 h-5 mr-2" />
            Get Started
          </>
        )}
      </button>
    </div>
  )
}