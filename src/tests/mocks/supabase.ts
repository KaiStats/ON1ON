import { vi } from 'vitest';

export const mockSupabaseClient = {
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
    getUser: vi.fn(),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
  })),
  storage: {
    from: vi.fn(() => ({
      upload: vi.fn(),
      download: vi.fn(),
      remove: vi.fn(),
      getPublicUrl: vi.fn(),
    })),
  },
  rpc: vi.fn(),
};

export const mockUser = {
  id: 'test-user-id-123',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00.000Z',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  role: 'authenticated',
};

export const mockSession = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  expires_at: Date.now() + 3600000,
  token_type: 'bearer',
  user: mockUser,
};

export const mockUserProfile = {
  id: 'test-user-id-123',
  user_id: 'test-user-id-123',
  email: 'test@example.com',
  truck_name: 'Test Food Truck',
  phone_number: '+1234567890',
  onboarding_completed: false,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
};

export const mockRevenueScan = {
  id: 'scan-123',
  user_id: 'test-user-id-123',
  efficiency_score: 75,
  revenue_leak_amount: 14000,
  recommendations: [
    {
      title: 'Optimize Menu Pricing',
      description: 'Increase prices on high-demand items',
      priority: 'high',
      estimated_impact: 5000,
    },
  ],
  created_at: '2024-01-01T00:00:00.000Z',
};

export const mockSubscription = {
  id: 'sub-123',
  user_id: 'test-user-id-123',
  stripe_subscription_id: 'sub_stripe_123',
  tier: 'pro',
  status: 'active',
  current_period_start: '2024-01-01T00:00:00.000Z',
  current_period_end: '2024-02-01T00:00:00.000Z',
  created_at: '2024-01-01T00:00:00.000Z',
};

export function createMockSupabaseClient() {
  return mockSupabaseClient;
}

export function resetMockSupabaseClient() {
  Object.values(mockSupabaseClient.auth).forEach((fn) => {
    if (typeof fn === 'function') {
      vi.clearAllMocks();
    }
  });
}
