export const STRIPE_CONFIG = {
  publishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
};

export const PRODUCT_PRICES = {
  revenueAuditor: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_REVENUE_AUDITOR,
    name: 'Revenue Leak Auditor',
    price: 197,
    description: 'AI-powered photo analysis'
  },
  permitPredictor: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_PERMIT_PREDICTOR,
    name: 'Permit Predictor',
    price: 297,
    description: 'Know your approval odds before applying'
  },
  eventBlueprint: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_EVENT_BLUEPRINT,
    name: 'Event Blueprint',
    price: 247,
    description: 'Auto-generated event applications'
  },
  bundle: {
    priceId: import.meta.env.VITE_STRIPE_PRICE_BUNDLE,
    name: 'Empire Starter Bundle',
    price: 597,
    description: 'All 3 products - Save $144!',
    savings: 144
  }
};

export default STRIPE_CONFIG;
