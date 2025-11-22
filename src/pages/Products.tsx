import React from 'react'
import { ProductCard } from '../components/ProductCard'
import { stripeProducts } from '../stripe-config'

export function Products() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Unlock the power of AI-driven insights for your food truck business. 
            Choose the perfect plan to maximize your revenue and streamline operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stripeProducts.map((product, index) => (
            <ProductCard
              key={product.priceId}
              product={product}
              featured={index === 0} // Make the first product (Empire Bundle) featured
            />
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Why Choose Our Solutions?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">AI-Powered Analysis</h3>
                <p className="text-gray-600 text-sm">
                  Advanced machine learning algorithms analyze your business data to provide actionable insights.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Proven Results</h3>
                <p className="text-gray-600 text-sm">
                  Our customers typically see 15-30% revenue increases within the first 3 months.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Expert Support</h3>
                <p className="text-gray-600 text-sm">
                  Get dedicated support from our team of food truck industry experts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}