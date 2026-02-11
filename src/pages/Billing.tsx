import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSubscription } from '../hooks/useSubscription';
import { supabase } from '../lib/supabase';
import { toastError } from '../lib/toastUtils';
import {
  ArrowLeft,
  CreditCard,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Loader2,
  Download,
  Clock,
} from 'lucide-react';

interface BillingProps {
  onBack: () => void;
}

interface Invoice {
  id: string;
  date: number | string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  pdf_url?: string;
  hosted_url?: string;
  number?: string;
  currency?: string;
}

export default function Billing({ onBack }: BillingProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { subscription, usage, loading: subLoading } = useSubscription();
  const [managingBilling, setManagingBilling] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(true);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoadingInvoices(true);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setInvoices([]);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-invoices`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch invoices');
      }

      const data = await response.json();
      setInvoices(data.invoices || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
      setInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  const handleManageBilling = async () => {
    if (!user) return;

    setManagingBilling(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No active session');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/customer-portal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            return_url: window.location.href,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to open billing portal');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Error opening billing portal:', error);
      toastError(`Failed to open billing portal: ${error.message}`);
    } finally {
      setManagingBilling(false);
    }
  };

  const formatDate = (dateString: string | number) => {
    const date = typeof dateString === 'number'
      ? new Date(dateString * 1000)
      : new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-[#00FF88] bg-[#00FF88]/10 border-[#00FF88]/30';
      case 'cancelled':
      case 'past_due':
        return 'text-[#FF006E] bg-[#FF006E]/10 border-[#FF006E]/30';
      case 'trialing':
        return 'text-[#00D9FF] bg-[#00D9FF]/10 border-[#00D9FF]/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getInvoiceStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle size={16} className="text-[#00FF88]" />;
      case 'pending':
        return <Clock size={16} className="text-[#00D9FF]" />;
      case 'failed':
        return <XCircle size={16} className="text-[#FF006E]" />;
      default:
        return <AlertCircle size={16} className="text-gray-400" />;
    }
  };

  if (subLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00FF88] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#00D9FF] hover:text-[#00FF88] mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Dashboard</span>
        </button>

        <h1 className="text-4xl font-black text-white mb-8">
          Billing & Subscription
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="text-[#00FF88]" size={24} />
              <h2 className="text-xl font-bold text-white">Current Plan</h2>
            </div>

            {subscription ? (
              <>
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-3xl font-black text-[#00FF88]">
                      {subscription.tier.charAt(0).toUpperCase() + subscription.tier.slice(1)}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(
                        subscription.status
                      )}`}
                    >
                      {subscription.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    {subscription.billing_period === 'monthly' ? 'Monthly' : 'Annual'} billing
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Price</span>
                    <span className="text-white font-bold">
                      {formatPrice(subscription.tier === 'starter' ? 197 : subscription.tier === 'pro' ? 397 : 697)}
                      /{subscription.billing_period === 'monthly' ? 'mo' : 'yr'}
                    </span>
                  </div>

                  {subscription.current_period_end && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Next billing date</span>
                      <span className="text-white">
                        {typeof subscription.current_period_end === 'string'
                          ? formatDate(subscription.current_period_end)
                          : formatDate(subscription.current_period_end)}
                      </span>
                    </div>
                  )}

                  {subscription.cancel_at_period_end && subscription.current_period_end && (
                    <div className="flex items-center gap-2 text-[#FF006E] text-sm p-3 bg-[#FF006E]/10 rounded-lg border border-[#FF006E]/30">
                      <AlertCircle size={16} />
                      <span>Subscription will cancel on {formatDate(subscription.current_period_end)}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleManageBilling}
                  disabled={managingBilling}
                  className="w-full bg-gradient-to-r from-[#00D9FF] to-[#00FF88] text-black font-bold py-3 px-6 rounded-xl hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {managingBilling ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      <span>Opening portal...</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink size={20} />
                      <span>Manage Subscription</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No active subscription</p>
                <button
                  onClick={() => navigate('/#pricing')}
                  className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-xl hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300"
                >
                  View Plans
                </button>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="text-[#00FF88]" size={24} />
              <h2 className="text-xl font-bold text-white">Usage This Month</h2>
            </div>

            {usage ? (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Revenue Audits</span>
                    <span className="text-white font-bold">
                      {usage.audits_used} / {usage.audits_limit === null ? '∞' : usage.audits_limit}
                    </span>
                  </div>
                  {usage.audits_limit !== null && (
                    <div className="w-full bg-[#0a0a0a] rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#00FF88] to-[#00D9FF] transition-all duration-300"
                        style={{
                          width: `${Math.min((usage.audits_used / usage.audits_limit) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Permit Predictions</span>
                    <span className="text-white font-bold">
                      {usage.permits_used} / {usage.permits_limit === null ? '∞' : usage.permits_limit}
                    </span>
                  </div>
                  {usage.permits_limit !== null && (
                    <div className="w-full bg-[#0a0a0a] rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FF006E] to-[#FF6B35] transition-all duration-300"
                        style={{
                          width: `${Math.min((usage.permits_used / usage.permits_limit) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <p className="text-gray-400 text-xs">
                    Usage resets on {subscription?.current_period_end
                      ? formatDate(subscription.current_period_end)
                      : formatDate(new Date().toISOString())}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400">No usage data available</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30">
          <div className="flex items-center gap-3 mb-6">
            <DollarSign className="text-[#00FF88]" size={24} />
            <h2 className="text-xl font-bold text-white">Billing History</h2>
          </div>

          {loadingInvoices ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 text-[#00FF88] animate-spin mx-auto" />
            </div>
          ) : invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left text-gray-400 text-sm font-semibold pb-3">Date</th>
                    <th className="text-left text-gray-400 text-sm font-semibold pb-3">Amount</th>
                    <th className="text-left text-gray-400 text-sm font-semibold pb-3">Status</th>
                    <th className="text-right text-gray-400 text-sm font-semibold pb-3">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-gray-800/50">
                      <td className="py-4 text-white">{formatDate(invoice.date)}</td>
                      <td className="py-4 text-white font-bold">{formatPrice(invoice.amount)}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {getInvoiceStatusIcon(invoice.status)}
                          <span className="text-white capitalize">{invoice.status}</span>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        {invoice.pdf_url ? (
                          <a
                            href={invoice.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#00D9FF] hover:text-[#00FF88] transition-colors flex items-center justify-end gap-1"
                          >
                            <Download size={16} />
                            <span className="text-sm">Download</span>
                          </a>
                        ) : (
                          <button
                            onClick={handleManageBilling}
                            className="text-[#00D9FF] hover:text-[#00FF88] transition-colors text-sm"
                          >
                            View in portal
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">No billing history yet</p>
            </div>
          )}
        </div>

        <div className="mt-6 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl p-6 border border-[#00FF88]/20">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-[#00D9FF] flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="text-white font-bold mb-2">Billing Portal</h3>
              <p className="text-gray-400 text-sm">
                Use the "Manage Subscription" button to update payment methods, view invoices, or cancel your subscription through Stripe's secure billing portal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
