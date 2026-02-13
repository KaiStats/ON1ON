import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  getUserPreferences,
  updateUserPreferences,
  applyPreferences,
  injectColorBlindFilters,
  UserPreferences
} from '../../lib/personalization';
import EnhancedButton from '../../components/EnhancedButton';
import { AnimatedEmptyState } from '../../components/AnimatedEmptyState';
import { SkeletonCard, SkeletonList, SkeletonDashboard } from '../../components/Skeleton';
import {
  Palette,
  Type,
  Zap,
  Globe,
  Bell,
  Layout,
  Eye,
  Moon,
  Sun,
  Monitor,
  RefreshCw,
  Sparkles,
  Inbox,
  FileText,
  BarChart2,
  Settings,
  Search,
  CheckCircle
} from 'lucide-react';

export default function PolishTest() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSkeletons, setShowSkeletons] = useState(false);
  const [showEmptyState, setShowEmptyState] = useState(false);
  const [emptyStateType, setEmptyStateType] = useState<'revenue' | 'reports' | 'analytics' | 'settings' | 'search'>('revenue');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    injectColorBlindFilters();
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const prefs = await getUserPreferences(user.id);
      setPreferences(prefs);
    } catch (error) {
      console.error('Failed to load preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const updatePref = async (updates: Partial<UserPreferences>) => {
    if (!user?.id || !preferences) return;

    setSaving(true);
    try {
      await updateUserPreferences(user.id, updates);
      const newPrefs = { ...preferences, ...updates };
      setPreferences(newPrefs);
      applyPreferences(updates);
    } catch (error) {
      console.error('Failed to update preferences:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-6">
        <div className="max-w-6xl mx-auto">
          <SkeletonDashboard />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-[#00D9FF]" />
            <h1 className="text-3xl font-bold">Polish & Delight Test</h1>
          </div>
          <p className="text-gray-400">
            Test micro-interactions, accessibility features, and personalization options
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Palette className="w-6 h-6 text-[#00FF88]" />
              Theme & Appearance
            </h2>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-400 mb-3 block">
                  Color Theme
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'auto', label: 'Auto', icon: Monitor }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => updatePref({ theme: value as any })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        preferences?.theme === value
                          ? 'border-[#00D9FF] bg-[#00D9FF]/10'
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                      aria-label={`Select ${label} theme`}
                      aria-pressed={preferences?.theme === value}
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-sm">{label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between p-4 bg-black/30 rounded-lg cursor-pointer hover:bg-black/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5 text-[#00FF88]" />
                    <div>
                      <div className="font-medium">High Contrast Mode</div>
                      <div className="text-sm text-gray-400">Improved visibility</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences?.highContrast || false}
                    onChange={(e) => updatePref({ highContrast: e.target.checked })}
                    className="w-5 h-5"
                    aria-label="Toggle high contrast mode"
                  />
                </label>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-400 mb-3 block">
                  Color Blind Mode
                </label>
                <select
                  value={preferences?.colorBlindMode || 'none'}
                  onChange={(e) => updatePref({ colorBlindMode: e.target.value as any })}
                  className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                  aria-label="Select color blind mode"
                >
                  <option value="none">None</option>
                  <option value="protanopia">Protanopia (Red-blind)</option>
                  <option value="deuteranopia">Deuteranopia (Green-blind)</option>
                  <option value="tritanopia">Tritanopia (Blue-blind)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Type className="w-6 h-6 text-[#00D9FF]" />
              Typography & Accessibility
            </h2>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-400 mb-3 block">
                  Font Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: 'small', label: 'S' },
                    { value: 'medium', label: 'M' },
                    { value: 'large', label: 'L' },
                    { value: 'x-large', label: 'XL' }
                  ].map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updatePref({ fontSize: value as any })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all font-bold ${
                        preferences?.fontSize === value
                          ? 'border-[#00D9FF] bg-[#00D9FF]/10'
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                      aria-label={`Set font size to ${label}`}
                      aria-pressed={preferences?.fontSize === value}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between p-4 bg-black/30 rounded-lg cursor-pointer hover:bg-black/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-[#FFD700]" />
                    <div>
                      <div className="font-medium">Reduced Motion</div>
                      <div className="text-sm text-gray-400">Minimize animations</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences?.reducedMotion || false}
                    onChange={(e) => updatePref({ reducedMotion: e.target.checked })}
                    className="w-5 h-5"
                    aria-label="Toggle reduced motion"
                  />
                </label>
              </div>

              <div className="p-4 bg-[#00FF88]/10 rounded-lg border border-[#00FF88]/30">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00FF88] mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium mb-1">Keyboard Navigation Ready</div>
                    <div className="text-gray-400">
                      Press Tab to navigate, Enter to select, Esc to cancel
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-400 mb-3 block">
                  Language
                </label>
                <select
                  value={preferences?.language || 'en'}
                  onChange={(e) => updatePref({ language: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                  aria-label="Select language"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                  <option value="zh">中文</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Layout className="w-6 h-6 text-[#B537F2]" />
            Loading States & Empty States
          </h2>

          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <EnhancedButton
                variant={showSkeletons ? 'primary' : 'secondary'}
                onClick={() => setShowSkeletons(!showSkeletons)}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Toggle Skeleton Screens
              </EnhancedButton>

              <EnhancedButton
                variant={showEmptyState ? 'primary' : 'secondary'}
                onClick={() => setShowEmptyState(!showEmptyState)}
              >
                <Inbox className="w-4 h-4 mr-2" />
                Toggle Empty State
              </EnhancedButton>

              {showEmptyState && (
                <select
                  value={emptyStateType}
                  onChange={(e) => setEmptyStateType(e.target.value as any)}
                  className="px-4 py-2 bg-black border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D9FF]"
                >
                  <option value="revenue">Revenue</option>
                  <option value="reports">Reports</option>
                  <option value="analytics">Analytics</option>
                  <option value="settings">Settings</option>
                  <option value="search">Search</option>
                </select>
              )}
            </div>

            {showSkeletons && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid gap-6 md:grid-cols-2">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
                <SkeletonList items={3} />
              </div>
            )}

            {showEmptyState && (
              <AnimatedEmptyState
                icon={emptyStateType === 'revenue' ? BarChart2 :
                      emptyStateType === 'reports' ? FileText :
                      emptyStateType === 'analytics' ? BarChart2 :
                      emptyStateType === 'settings' ? Settings : Search}
                title={`No ${emptyStateType} yet`}
                description={`Get started by creating your first ${emptyStateType === 'revenue' ? 'revenue scan' : emptyStateType === 'reports' ? 'report' : emptyStateType === 'analytics' ? 'analytics dashboard' : emptyStateType === 'settings' ? 'settings profile' : 'search query'}`}
                illustration={emptyStateType}
                actionLabel={`Create ${emptyStateType === 'revenue' ? 'Scan' : emptyStateType === 'reports' ? 'Report' : emptyStateType === 'analytics' ? 'Dashboard' : emptyStateType === 'settings' ? 'Profile' : 'Search'}`}
                onAction={() => alert(`Creating ${emptyStateType}...`)}
                secondaryActionLabel="Learn More"
                onSecondaryAction={() => alert('Opening documentation...')}
              />
            )}
          </div>
        </div>

        <div className="mb-6 p-6 bg-[#1a1a2e] rounded-lg border border-gray-700">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#FFD700]" />
            Notification Preferences
          </h2>

          <div className="space-y-4">
            {[
              { key: 'email', label: 'Email Notifications', description: 'Receive updates via email' },
              { key: 'push', label: 'Push Notifications', description: 'Browser push notifications' },
              { key: 'sms', label: 'SMS Notifications', description: 'Text message alerts' }
            ].map(({ key, label, description }) => (
              <label
                key={key}
                className="flex items-center justify-between p-4 bg-black/30 rounded-lg cursor-pointer hover:bg-black/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-[#FFD700]" />
                  <div>
                    <div className="font-medium">{label}</div>
                    <div className="text-sm text-gray-400">{description}</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences?.notificationSettings?.[key as keyof typeof preferences.notificationSettings] || false}
                  onChange={(e) => updatePref({
                    notificationSettings: {
                      ...preferences?.notificationSettings,
                      [key]: e.target.checked
                    } as any
                  })}
                  className="w-5 h-5"
                  aria-label={`Toggle ${label.toLowerCase()}`}
                />
              </label>
            ))}
          </div>
        </div>

        {saving && (
          <div className="fixed bottom-6 right-6 px-6 py-3 bg-[#00FF88] text-black rounded-lg shadow-2xl flex items-center gap-3 animate-slide-up">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="font-medium">Saving preferences...</span>
          </div>
        )}

        <div className="p-6 bg-gradient-to-r from-[#00FF88]/10 to-[#00D9FF]/10 rounded-lg border border-[#00FF88]/30">
          <div className="flex items-start gap-4">
            <Sparkles className="w-6 h-6 text-[#00D9FF] mt-1" />
            <div>
              <h3 className="text-lg font-bold mb-2">All Features Active</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Smooth page transitions and micro-interactions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Skeleton screens instead of spinners
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Animated empty states with helpful suggestions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Full keyboard navigation support
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Screen reader compatibility with ARIA labels
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Personalized theme and accessibility options
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00FF88]" />
                  Color-blind friendly modes
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
