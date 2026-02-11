import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { RefreshCw, Building2, CheckCircle, AlertCircle } from 'lucide-react';

interface PlaidItem {
  id: string;
  institution_name: string;
  status: string;
  last_sync_at: string;
  created_at: string;
  access_token: string;
}

export function PlaidLink() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setSyncing] = useState(false);
  const [connectedBanks, setConnectedBanks] = useState<PlaidItem[]>([]);

  useEffect(() => {
    loadConnectedBanks();
  }, [user]);

  async function loadConnectedBanks() {
    if (!user) return;

    const { data } = await supabase
      .from('plaid_items')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setConnectedBanks(data);
    }
  }

  async function handleConnect() {
    if (!user) return;

    setIsLoading(true);

    try {
      // Get link token from backend
      const { data: tokenData, error: tokenError } = await supabase.functions.invoke('plaid-connect', {
        body: { action: 'create_link_token', user_id: user.id }
      });

      if (tokenError) throw tokenError;

      const linkToken = tokenData.link_token;

      // Load Plaid Link script if not already loaded
      if (!window.Plaid) {
        const script = document.createElement('script');
        script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
        script.async = true;
        document.body.appendChild(script);

        await new Promise((resolve) => {
          script.onload = resolve;
        });
      }

      // Initialize Plaid Link
      const handler = window.Plaid.create({
        token: linkToken,
        onSuccess: async (public_token: string, _metadata: any) => {
          try {
            // Exchange public token for access token
            const { error: exchangeError } = await supabase.functions.invoke('plaid-connect', {
              body: {
                action: 'exchange_public_token',
                user_id: user.id,
                public_token,
              }
            });

            if (exchangeError) throw exchangeError;

            success('Bank account connected successfully!');
            loadConnectedBanks();
          } catch (err) {
            console.error('Exchange error:', err);
            error('Failed to connect bank account');
          }
        },
        onExit: (err: any) => {
          if (err) {
            console.error('Plaid Link exit error:', err);
          }
        },
      });

      handler.open();
    } catch (err) {
      console.error('Plaid Link error:', err);
      error('Failed to initialize bank connection');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSync(_itemId: string, accessToken: string) {
    setSyncing(true);

    try {
      const { error: syncError } = await supabase.functions.invoke('plaid-connect', {
        body: {
          action: 'sync_transactions',
          access_token: accessToken,
          user_id: user?.id,
        }
      });

      if (syncError) throw syncError;

      success('Transactions synced successfully!');
      loadConnectedBanks();
    } catch (err) {
      console.error('Sync error:', err);
      error('Failed to sync transactions');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Bank Accounts</h2>
        <button
          onClick={handleConnect}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Building2 className="w-4 h-4" />
              <span>Connect Bank Account</span>
            </>
          )}
        </button>
      </div>

      {connectedBanks.length === 0 ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Bank Accounts Connected</h3>
          <p className="text-gray-600 mb-4">
            Connect your bank account to automatically track expenses and generate financial reports.
          </p>
          <button
            onClick={handleConnect}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Connect Your First Bank
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {connectedBanks.map((bank) => (
            <div key={bank.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="w-8 h-8 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{bank.institution_name}</h3>
                    <p className="text-sm text-gray-600">
                      Last synced: {new Date(bank.last_sync_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {bank.status === 'active' ? (
                    <span className="flex items-center gap-1 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      {bank.status}
                    </span>
                  )}

                  <button
                    onClick={() => handleSync(bank.id, bank.access_token)}
                    disabled={isSyncing}
                    className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    Sync Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-2">Why Connect Your Bank?</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Automatic expense tracking and categorization</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Real-time cash flow monitoring</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Professional P&L statements for lenders</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>60-90 day cash flow forecasting</span>
          </li>
        </ul>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-gray-700">
        <strong className="text-green-800">🔒 Secure & Private:</strong> We use bank-level 256-bit encryption.
        We never store your bank login credentials. Your data is protected by Plaid's industry-leading security.
      </div>
    </div>
  );
}

// Type declaration for Plaid global
declare global {
  interface Window {
    Plaid: any;
  }
}
