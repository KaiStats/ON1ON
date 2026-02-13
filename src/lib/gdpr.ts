import { supabase } from './supabase';

export interface GDPRExportData {
  userProfile: any;
  revenueScans: any[];
  purchases: any[];
  demoBookings: any[];
  referrals: any[];
  exportDate: string;
  dataRetentionPolicy: string;
}

export async function exportUserData(userId: string): Promise<GDPRExportData> {
  try {
    const [
      profileResult,
      scansResult,
      purchasesResult,
      bookingsResult,
      referralsResult
    ] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', userId).single(),
      supabase.from('revenue_scans').select('*').eq('user_id', userId),
      supabase.from('purchases').select('*').eq('user_id', userId),
      supabase.from('demo_bookings').select('*').eq('user_id', userId),
      supabase.from('referrals').select('*').eq('referrer_id', userId)
    ]);

    const errors = [
      { name: 'profile', result: profileResult },
      { name: 'scans', result: scansResult },
      { name: 'purchases', result: purchasesResult },
      { name: 'bookings', result: bookingsResult },
      { name: 'referrals', result: referralsResult }
    ].filter(({ result }) => result.error);

    if (errors.length > 0) {
      throw new Error(`Failed to export: ${errors.map(e => e.name).join(', ')}`);
    }

    return {
      userProfile: profileResult.data || {},
      revenueScans: scansResult.data || [],
      purchases: purchasesResult.data || [],
      demoBookings: bookingsResult.data || [],
      referrals: referralsResult.data || [],
      exportDate: new Date().toISOString(),
      dataRetentionPolicy: 'Data is retained as long as your account is active. You can request deletion at any time.'
    };
  } catch (error) {
    console.error('Failed to export user data:', error);
    throw new Error('Failed to export user data. Please try again later.');
  }
}

export async function deleteUserData(userId: string): Promise<void> {
  try {
    const tables = [
      'revenue_scans',
      'demo_bookings',
      'referrals',
      'purchases',
      'user_profiles'
    ];

    for (const table of tables) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq(table === 'referrals' ? 'referrer_id' : 'user_id', userId);

      if (error) {
        console.error(`Failed to delete from ${table}:`, error);
        throw error;
      }
    }

    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError) {
      console.error('Failed to delete auth user:', authError);
      throw authError;
    }
  } catch (error) {
    console.error('Failed to delete user data:', error);
    throw new Error('Failed to delete user data. Please contact support.');
  }
}

export async function anonymizeUserData(userId: string): Promise<void> {
  try {
    const anonymousEmail = `deleted-${userId.slice(0, 8)}@on1on.local`;

    const { error } = await supabase
      .from('user_profiles')
      .update({
        email: anonymousEmail,
        full_name: 'Deleted User',
        phone: null,
        business_name: 'Deleted Business',
        anonymized_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Failed to anonymize user data:', error);
    throw new Error('Failed to anonymize user data.');
  }
}

export async function requestDataDeletion(
  userId: string,
  reason?: string
): Promise<void> {
  try {
    const { error } = await supabase.from('data_deletion_requests').insert({
      user_id: userId,
      reason,
      requested_at: new Date().toISOString(),
      status: 'pending'
    });

    if (error) throw error;

    await supabase.from('user_profiles').update({
      deletion_requested_at: new Date().toISOString()
    }).eq('id', userId);
  } catch (error) {
    console.error('Failed to request data deletion:', error);
    throw new Error('Failed to request data deletion.');
  }
}

export interface PrivacySettings {
  dataProcessingConsent: boolean;
  marketingEmailsConsent: boolean;
  analyticsConsent: boolean;
  thirdPartySharing: boolean;
}

export async function updatePrivacySettings(
  userId: string,
  settings: Partial<PrivacySettings>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        privacy_settings: settings,
        privacy_updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Failed to update privacy settings:', error);
    throw new Error('Failed to update privacy settings.');
  }
}

export async function getPrivacySettings(userId: string): Promise<PrivacySettings> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('privacy_settings')
      .eq('id', userId)
      .single();

    if (error) throw error;

    return data?.privacy_settings || {
      dataProcessingConsent: true,
      marketingEmailsConsent: false,
      analyticsConsent: true,
      thirdPartySharing: false
    };
  } catch (error) {
    console.error('Failed to get privacy settings:', error);
    return {
      dataProcessingConsent: true,
      marketingEmailsConsent: false,
      analyticsConsent: true,
      thirdPartySharing: false
    };
  }
}

export function clearLocalStorageData(): void {
  const keysToKeep = ['theme', 'language'];

  const allKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) allKeys.push(key);
  }

  allKeys.forEach(key => {
    if (!keysToKeep.includes(key)) {
      localStorage.removeItem(key);
    }
  });
}

export function clearSessionData(): void {
  sessionStorage.clear();
}

export function clearAllCookies(): void {
  const cookies = document.cookie.split(';');

  cookies.forEach(cookie => {
    const [name] = cookie.split('=');
    document.cookie = `${name.trim()}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  });
}

export async function performFullDataCleanup(userId: string): Promise<void> {
  await deleteUserData(userId);

  clearLocalStorageData();
  clearSessionData();
  clearAllCookies();

  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
  }
}

export function getDataRetentionInfo(): {
  policy: string;
  duration: string;
  deletionProcess: string;
} {
  return {
    policy: 'We retain your data for as long as your account is active or as needed to provide you services.',
    duration: 'Active account data: Indefinite. Deleted account data: 30 days backup retention.',
    deletionProcess: 'Account deletion requests are processed within 30 days. Some data may be retained for legal compliance.'
  };
}
