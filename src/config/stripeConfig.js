export const STRIPE_CONFIG = {
  publishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
};

export const SUBSCRIPTION_PRICES = {
  starter: {
    monthly: {
      priceId: 'price_1ScFYMCsDPaGs8pl6WCBovDb',
      name: 'Starter Monthly',
      price: 47,
      interval: 'month'
    },
    annual: {
      priceId: 'price_1ScHjrCsDPaGs8plf0CSTHFX',
      name: 'Starter Annual',
      price: 470,
      interval: 'year',
      monthlyEquivalent: 47
    }
  },
  pro: {
    monthly: {
      priceId: 'price_1ScFa1CsDPaGs8plnkPJ03vG',
      name: 'Pro Monthly',
      price: 147,
      interval: 'month'
    },
    annual: {
      priceId: 'price_1ScHhmCsDPaGs8plSZfo7zJJ',
      name: 'Pro Annual',
      price: 1470,
      interval: 'year',
      monthlyEquivalent: 147
    }
  },
  enterprise: {
    monthly: {
      priceId: 'price_1ScFc3CsDPaGs8plmxA4LS6g',
      name: 'Enterprise Monthly',
      price: 397,
      interval: 'month'
    },
    annual: {
      priceId: 'price_1ScHg8CsDPaGs8plaF6xBeBU',
      name: 'Enterprise Annual',
      price: 3970,
      interval: 'year',
      monthlyEquivalent: 397
    }
  },
  autopilot: {
    monthly: {
      priceId: 'price_1SicxeCsDPaGs8plVOIqpxAD',
      name: 'Autopilot Monthly',
      price: 697,
      interval: 'month'
    },
    annual: {
      priceId: 'price_1SjqsiCsDPaGs8plEr9jqeGy',
      name: 'Autopilot Annual',
      price: 6970,
      interval: 'year',
      monthlyEquivalent: 697
    }
  }
};

export default STRIPE_CONFIG;
