export interface StripeProduct {
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
  price: number;
  currency: string;
  interval?: 'month' | 'year';
}

export const stripeProducts: StripeProduct[] = [
  {
    priceId: 'price_1ScFYMCsDPaGs8pl6WCBovDb',
    name: 'Starter',
    description: 'Test The Waters',
    mode: 'subscription',
    price: 47.00,
    currency: 'usd',
    interval: 'month'
  },
  {
    priceId: 'price_1ScHjrCsDPaGs8plf0CSTHFX',
    name: 'Starter',
    description: 'Test The Waters',
    mode: 'subscription',
    price: 470.00,
    currency: 'usd',
    interval: 'year'
  },
  {
    priceId: 'price_1ScFa1CsDPaGs8plnkPJ03vG',
    name: 'Pro',
    description: 'Revenue Optimizer',
    mode: 'subscription',
    price: 147.00,
    currency: 'usd',
    interval: 'month'
  },
  {
    priceId: 'price_1ScHhmCsDPaGs8plSZfo7zJJ',
    name: 'Pro',
    description: 'Revenue Optimizer',
    mode: 'subscription',
    price: 1470.00,
    currency: 'usd',
    interval: 'year'
  },
  {
    priceId: 'price_1ScFc3CsDPaGs8plmxA4LS6g',
    name: 'Enterprise',
    description: 'Multi-Truck Command Center',
    mode: 'subscription',
    price: 397.00,
    currency: 'usd',
    interval: 'month'
  },
  {
    priceId: 'price_1ScHg8CsDPaGs8plaF6xBeBU',
    name: 'Enterprise',
    description: 'Multi-Truck Command Center',
    mode: 'subscription',
    price: 3970.00,
    currency: 'usd',
    interval: 'year'
  },
  {
    priceId: 'price_1SicxeCsDPaGs8plVOIqpxAD',
    name: 'Autopilot',
    description: 'AI Does Everything',
    mode: 'subscription',
    price: 697.00,
    currency: 'usd',
    interval: 'month'
  },
  {
    priceId: 'price_1SjqsiCsDPaGs8plEr9jqeGy',
    name: 'Autopilot',
    description: 'AI Does Everything',
    mode: 'subscription',
    price: 6970.00,
    currency: 'usd',
    interval: 'year'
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