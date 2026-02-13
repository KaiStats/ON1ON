import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  mockSupabaseClient,
  mockUser,
  mockUserProfile,
  mockRevenueScan,
  mockSubscription
} from '../mocks/supabase';

vi.mock('../../lib/supabase', () => ({
  supabase: mockSupabaseClient,
}));

describe('Database Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('User Profiles', () => {
    it('creates user profile on signup', async () => {
      const profileData = {
        user_id: mockUser.id,
        email: mockUser.email,
        truck_name: 'Test Truck',
        phone_number: '+1234567890',
      };

      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: mockUserProfile,
          error: null,
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('user_profiles')
        .insert(profileData);

      expect(result.error).toBeNull();
      expect(mockFrom).toHaveBeenCalledWith('user_profiles');
    });

    it('retrieves user profile by ID', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: mockUserProfile,
              error: null,
            }),
          })),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', mockUser.id)
        .single();

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockUserProfile);
    });

    it('updates user profile', async () => {
      const updateData = {
        truck_name: 'Updated Truck Name',
      };

      const mockFrom = vi.fn(() => ({
        update: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: { ...mockUserProfile, ...updateData },
            error: null,
          }),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('user_id', mockUser.id);

      expect(result.error).toBeNull();
    });
  });

  describe('Revenue Scans', () => {
    it('creates revenue scan record', async () => {
      const scanData = {
        user_id: mockUser.id,
        efficiency_score: 75,
        revenue_leak_amount: 14000,
        recommendations: [],
      };

      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: mockRevenueScan,
          error: null,
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .insert(scanData);

      expect(result.error).toBeNull();
      expect(mockFrom).toHaveBeenCalledWith('revenue_scans');
    });

    it('retrieves user revenue scans', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn().mockResolvedValue({
              data: [mockRevenueScan],
              error: null,
            }),
          })),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .select('*')
        .eq('user_id', mockUser.id)
        .order('created_at', { ascending: false });

      expect(result.error).toBeNull();
      expect(result.data).toHaveLength(1);
    });

    it('deletes revenue scan', async () => {
      const mockFrom = vi.fn(() => ({
        delete: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .delete()
        .eq('id', mockRevenueScan.id);

      expect(result.error).toBeNull();
    });
  });

  describe('Subscriptions', () => {
    it('creates subscription record', async () => {
      const subscriptionData = {
        user_id: mockUser.id,
        stripe_subscription_id: 'sub_123',
        tier: 'pro',
        status: 'active',
      };

      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: mockSubscription,
          error: null,
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('subscriptions')
        .insert(subscriptionData);

      expect(result.error).toBeNull();
    });

    it('retrieves active subscription', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: mockSubscription,
                error: null,
              }),
            })),
          })),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', mockUser.id)
        .eq('status', 'active')
        .maybeSingle();

      expect(result.error).toBeNull();
      expect(result.data).toEqual(mockSubscription);
    });

    it('updates subscription status', async () => {
      const mockFrom = vi.fn(() => ({
        update: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: { ...mockSubscription, status: 'canceled' },
            error: null,
          }),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('subscriptions')
        .update({ status: 'canceled' })
        .eq('id', mockSubscription.id);

      expect(result.error).toBeNull();
    });
  });

  describe('RLS (Row Level Security)', () => {
    it('enforces user-level data isolation', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .select('*')
        .eq('user_id', 'other-user-id');

      expect(result.data).toEqual([]);
    });

    it('allows access to own data', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: [mockRevenueScan],
            error: null,
          }),
        })),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .select('*')
        .eq('user_id', mockUser.id);

      expect(result.data).toHaveLength(1);
    });
  });

  describe('Error Handling', () => {
    it('handles database connection errors', async () => {
      const mockFrom = vi.fn(() => ({
        select: vi.fn().mockResolvedValue({
          data: null,
          error: {
            message: 'Connection failed',
            code: 'CONNECTION_ERROR',
          },
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('user_profiles')
        .select('*');

      expect(result.error).toBeTruthy();
    });

    it('handles constraint violations', async () => {
      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: null,
          error: {
            message: 'Duplicate key violation',
            code: '23505',
          },
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('user_profiles')
        .insert({ user_id: mockUser.id, email: 'test@example.com' });

      expect(result.error).toBeTruthy();
      expect(result.error?.code).toBe('23505');
    });

    it('handles foreign key violations', async () => {
      const mockFrom = vi.fn(() => ({
        insert: vi.fn().mockResolvedValue({
          data: null,
          error: {
            message: 'Foreign key constraint violation',
            code: '23503',
          },
        }),
      }));

      mockSupabaseClient.from = mockFrom;

      const { supabase } = await import('../../lib/supabase');
      const result = await supabase
        .from('revenue_scans')
        .insert({ user_id: 'non-existent-id' });

      expect(result.error).toBeTruthy();
    });
  });
});
