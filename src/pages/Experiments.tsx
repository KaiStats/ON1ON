import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  ArrowLeft,
  Plus,
  Trash2,
  TrendingUp,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
} from 'lucide-react';

interface ExperimentsProps {
  onBack: () => void;
}

interface Experiment {
  id: string;
  item_name: string;
  old_price: number;
  new_price: number;
  start_date: string;
  end_date: string | null;
  revenue_impact: number | null;
  units_sold_old: number;
  units_sold_new: number;
  status: 'active' | 'completed' | 'cancelled';
  notes: string | null;
  created_at: string;
}

export default function Experiments({ onBack }: ExperimentsProps) {
  const { user } = useAuth();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    item_name: '',
    old_price: '',
    new_price: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadExperiments();
  }, [user]);

  const loadExperiments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pricing_experiments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setExperiments(data || []);
    } catch (error) {
      console.error('Error loading experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.item_name.trim()) {
      errors.item_name = 'Item name is required';
    }

    const oldPrice = parseFloat(formData.old_price);
    if (isNaN(oldPrice) || oldPrice <= 0) {
      errors.old_price = 'Valid old price is required';
    }

    const newPrice = parseFloat(formData.new_price);
    if (isNaN(newPrice) || newPrice <= 0) {
      errors.new_price = 'Valid new price is required';
    }

    if (oldPrice === newPrice) {
      errors.new_price = 'New price must be different from old price';
    }

    if (!formData.start_date) {
      errors.start_date = 'Start date is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!user || !validateForm()) return;

    setSaving(true);

    try {
      const { error } = await supabase.from('pricing_experiments').insert({
        user_id: user.id,
        item_name: formData.item_name.trim(),
        old_price: parseFloat(formData.old_price),
        new_price: parseFloat(formData.new_price),
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        notes: formData.notes || null,
        status: 'active',
      });

      if (error) throw error;

      setFormData({
        item_name: '',
        old_price: '',
        new_price: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        notes: '',
      });
      setFormErrors({});
      setShowCreateForm(false);
      await loadExperiments();
    } catch (error: any) {
      console.error('Error creating experiment:', error);
      alert(`Failed to create experiment: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experiment?')) return;

    try {
      const { error } = await supabase
        .from('pricing_experiments')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadExperiments();
    } catch (error: any) {
      console.error('Error deleting experiment:', error);
      alert(`Failed to delete experiment: ${error.message}`);
    }
  };

  const handleStatusUpdate = async (id: string, status: 'completed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('pricing_experiments')
        .update({
          status,
          end_date: new Date().toISOString().split('T')[0],
        })
        .eq('id', id);

      if (error) throw error;

      await loadExperiments();
    } catch (error: any) {
      console.error('Error updating experiment:', error);
      alert(`Failed to update experiment: ${error.message}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-[#00FF88] bg-[#00FF88]/10 border-[#00FF88]/30';
      case 'completed':
        return 'text-[#00D9FF] bg-[#00D9FF]/10 border-[#00D9FF]/30';
      case 'cancelled':
        return 'text-[#FF006E] bg-[#FF006E]/10 border-[#FF006E]/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Clock size={14} />;
      case 'completed':
        return <CheckCircle size={14} />;
      case 'cancelled':
        return <XCircle size={14} />;
      default:
        return null;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateImpact = (oldPrice: number, newPrice: number) => {
    const percentChange = ((newPrice - oldPrice) / oldPrice) * 100;
    return percentChange > 0 ? `+${percentChange.toFixed(1)}%` : `${percentChange.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00FF88] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#00D9FF] hover:text-[#00FF88] mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black text-white mb-2">Pricing Experiments</h1>
            <p className="text-gray-400">Test and track price changes to optimize revenue</p>
          </div>

          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-xl hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 flex items-center gap-2"
          >
            <Plus size={20} />
            <span>New Experiment</span>
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Create New Experiment</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 font-semibold mb-2">
                  Item Name <span className="text-[#FF006E]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.item_name}
                  onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                  placeholder="e.g., Chicken Tacos"
                  className={`w-full bg-[#0a0a0a] border ${
                    formErrors.item_name ? 'border-[#FF006E]' : 'border-[#00D9FF]/30'
                  } rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none transition-colors`}
                />
                {formErrors.item_name && (
                  <p className="text-[#FF006E] text-sm mt-1">{formErrors.item_name}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">
                  Old Price <span className="text-[#FF006E]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.old_price}
                  onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
                  placeholder="4.00"
                  className={`w-full bg-[#0a0a0a] border ${
                    formErrors.old_price ? 'border-[#FF006E]' : 'border-[#00D9FF]/30'
                  } rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none transition-colors`}
                />
                {formErrors.old_price && (
                  <p className="text-[#FF006E] text-sm mt-1">{formErrors.old_price}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">
                  New Price <span className="text-[#FF006E]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.new_price}
                  onChange={(e) => setFormData({ ...formData, new_price: e.target.value })}
                  placeholder="5.50"
                  className={`w-full bg-[#0a0a0a] border ${
                    formErrors.new_price ? 'border-[#FF006E]' : 'border-[#00D9FF]/30'
                  } rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none transition-colors`}
                />
                {formErrors.new_price && (
                  <p className="text-[#FF006E] text-sm mt-1">{formErrors.new_price}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">
                  Start Date <span className="text-[#FF006E]">*</span>
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className={`w-full bg-[#0a0a0a] border ${
                    formErrors.start_date ? 'border-[#FF006E]' : 'border-[#00D9FF]/30'
                  } rounded-lg px-4 py-3 text-white focus:border-[#00FF88] focus:outline-none transition-colors`}
                />
                {formErrors.start_date && (
                  <p className="text-[#FF006E] text-sm mt-1">{formErrors.start_date}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-300 font-semibold mb-2">Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add any notes about this experiment..."
                  rows={3}
                  className="w-full bg-[#0a0a0a] border border-[#00D9FF]/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00FF88] focus:outline-none transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={handleCreate}
                disabled={saving}
                className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-8 rounded-xl hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    <span>Create Experiment</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setShowCreateForm(false);
                  setFormErrors({});
                }}
                className="bg-[#1a1a2e] text-gray-300 font-bold py-3 px-8 rounded-xl hover:bg-[#252540] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {experiments.length === 0 ? (
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-12 border border-[#00D9FF]/30 text-center">
            <TrendingUp className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">No experiments yet</h3>
            <p className="text-gray-400 mb-6">
              Start testing price changes to find your optimal pricing strategy
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black font-bold py-3 px-6 rounded-xl hover:shadow-[0_0_30px_rgba(0,255,136,0.5)] transition-all duration-300 inline-flex items-center gap-2"
            >
              <Plus size={20} />
              <span>Create Your First Experiment</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {experiments.map((exp) => (
              <div
                key={exp.id}
                className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border border-[#00D9FF]/30 hover:border-[#00FF88]/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-white">{exp.item_name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${getStatusColor(
                          exp.status
                        )}`}
                      >
                        {getStatusIcon(exp.status)}
                        {exp.status.toUpperCase()}
                      </span>
                    </div>
                    {exp.notes && <p className="text-gray-400 text-sm">{exp.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    {exp.status === 'active' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(exp.id, 'completed')}
                          className="text-[#00D9FF] hover:text-[#00FF88] p-2 transition-colors"
                          title="Mark as completed"
                        >
                          <CheckCircle size={20} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(exp.id, 'cancelled')}
                          className="text-[#FF006E] hover:text-[#FF6B35] p-2 transition-colors"
                          title="Cancel experiment"
                        >
                          <XCircle size={20} />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(exp.id)}
                      className="text-[#FF006E] hover:text-[#FF6B35] p-2 transition-colors"
                      title="Delete experiment"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign size={16} className="text-[#FF006E]" />
                      <span className="text-gray-400 text-sm">Old Price</span>
                    </div>
                    <p className="text-white font-bold text-lg">{formatPrice(exp.old_price)}</p>
                  </div>

                  <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign size={16} className="text-[#00FF88]" />
                      <span className="text-gray-400 text-sm">New Price</span>
                    </div>
                    <p className="text-white font-bold text-lg">{formatPrice(exp.new_price)}</p>
                  </div>

                  <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp size={16} className="text-[#00D9FF]" />
                      <span className="text-gray-400 text-sm">Change</span>
                    </div>
                    <p className="text-white font-bold text-lg">
                      {calculateImpact(exp.old_price, exp.new_price)}
                    </p>
                  </div>

                  <div className="bg-[#0a0a0a]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-gray-400 text-sm">Started</span>
                    </div>
                    <p className="text-white font-bold text-sm">{formatDate(exp.start_date)}</p>
                  </div>
                </div>

                {exp.revenue_impact && (
                  <div className="mt-4 bg-[#00FF88]/10 border border-[#00FF88]/30 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="text-[#00FF88]" size={20} />
                      <span className="text-white font-bold">
                        Revenue Impact: {formatPrice(exp.revenue_impact)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
