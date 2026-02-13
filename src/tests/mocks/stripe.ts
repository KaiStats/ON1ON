import { vi } from 'vitest';

export const mockStripe = {
  redirectToCheckout: vi.fn(),
  confirmCardPayment: vi.fn(),
  createPaymentMethod: vi.fn(),
  retrievePaymentIntent: vi.fn(),
};

export const mockStripeElements = {
  create: vi.fn(() => ({
    mount: vi.fn(),
    unmount: vi.fn(),
    destroy: vi.fn(),
    on: vi.fn(),
    update: vi.fn(),
  })),
  getElement: vi.fn(),
};

export const mockCheckoutSession = {
  id: 'cs_test_123',
  url: 'https://checkout.stripe.com/pay/cs_test_123',
  status: 'open',
  customer: 'cus_test_123',
  payment_status: 'unpaid',
};

export function createMockStripe() {
  return mockStripe;
}

export function resetMockStripe() {
  Object.values(mockStripe).forEach((fn) => {
    if (typeof fn === 'function') {
      vi.clearAllMocks();
    }
  });
}
