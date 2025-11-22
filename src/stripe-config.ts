export interface StripeProduct {
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
  price: number;
  currency: string;
}

export const stripeProducts: StripeProduct[] = [
  {
    priceId: 'price_1SU5saEO0va11GrIRRBVaE2G',
    name: 'Empire Starter Bundle',
    description: 'All 3 products - Revenue Auditor + Permit Predictor + Event Blueprint. Save $144!',
    mode: 'payment',
    price: 597.00,
    currency: 'usd'
  },
  {
    priceId: 'price_1SU5onEO0va11GrIl7D2iMIX',
    name: 'Event Blueprint',
    description: 'Auto-generated applications for 40+ Vegas events. Get into premium festivals.',
    mode: 'payment',
    price: 247.00,
    currency: 'usd'
  },
  {
    priceId: 'price_1SU5jmEO0va11GrI4thzHglh',
    name: 'Permit Predictor',
    description: 'Calculate your permit approval odds before applying. Saves $300+ in rejection fees.',
    mode: 'payment',
    price: 297.00,
    currency: 'usd'
  },
  {
    priceId: 'price_1SU5VREO0va11GrIbIGKvsqO',
    name: 'Revenue Leak Auditor',
    description: 'AI-powered photo analysis that finds $5K-$15K in hidden revenue opportunities for Vegas food trucks',
    mode: 'payment',
    price: 197.00,
    currency: 'usd'
  }
];

export function getProductByPriceId(priceId: string): StripeProduct | undefined {
  return stripeProducts.find(product => product.priceId === priceId);
}

export function formatPrice(price: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(price);
}