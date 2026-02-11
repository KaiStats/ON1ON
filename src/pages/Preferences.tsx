import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Sun, Moon, Monitor, Type, Eye, Zap, Palette, Sidebar, ArrowLeft, LogOut } from 'lucide-react';

export default function Preferences() {
  const navigate = useNavigate();
  const {
    theme,
    actualTheme,
    highContrast,
    fontSize,
    reducedMotion,
    colorBlindMode,
    sidebarCollapsed,
    setTheme,
    setHighContrast,
    setFontSize,
    setReducedMotion,
    setColorBlindMode,
    setSidebarCollapsed
  } = useTheme();

  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Preferences
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Customize your experience with themes, accessibility options, and display settings.
          </p>
        </header>

        <div className="space-y-6">
          <section
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            aria-labelledby="theme-heading"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Sun className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
              <h2 id="theme-heading" className="text-xl font-semibold text-gray-900 dark:text-white">
                Theme
              </h2>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Choose your preferred color theme or let the system decide automatically.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                  theme === 'light'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                }`}
                aria-pressed={theme === 'light'}
              >
                <Sun className="w-5 h-5" aria-hidden="true" />
                <span className="font-medium">Light</span>
              </button>

              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                  theme === 'dark'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                }`}
                aria-pressed={theme === 'dark'}
              >
                <Moon className="w-5 h-5" aria-hidden="true" />
                <span className="font-medium">Dark</span>
              </button>

              <button
                onClick={() => setTheme('auto')}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                  theme === 'auto'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                }`}
                aria-pressed={theme === 'auto'}
              >
                <Monitor className="w-5 h-5" aria-hidden="true" />
                <span className="font-medium">Auto</span>
              </button>
            </div>

            {theme === 'auto' && (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                Currently using <span className="font-medium">{actualTheme}</span> mode based on your system preferences.
              </p>
            )}
          </section>

          <section
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            aria-labelledby="font-heading"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Type className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
              <h2 id="font-heading" className="text-xl font-semibold text-gray-900 dark:text-white">
                Font Size
              </h2>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Adjust the base font size for better readability.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['small', 'medium', 'large', 'x-large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                    fontSize === size
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                  }`}
                  aria-pressed={fontSize === size}
                >
                  <span className="font-medium capitalize">{size === 'x-large' ? 'XL' : size}</span>
                </button>
              ))}
            </div>
          </section>

          <section
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            aria-labelledby="accessibility-heading"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Eye className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
              <h2 id="accessibility-heading" className="text-xl font-semibold text-gray-900 dark:text-white">
                Accessibility
              </h2>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                    High Contrast
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Increase contrast for better visibility
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={highContrast}
                  onClick={() => setHighContrast(!highContrast)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                    highContrast ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      highContrast ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                    Reduced Motion
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Minimize animations and transitions
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={reducedMotion}
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                    reducedMotion ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      reducedMotion ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
            </div>
          </section>

          <section
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            aria-labelledby="colorblind-heading"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Palette className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
              <h2 id="colorblind-heading" className="text-xl font-semibold text-gray-900 dark:text-white">
                Color Blind Mode
              </h2>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Adjust color palettes for different types of color blindness.
            </p>

            <div className="space-y-2">
              {[
                { value: 'none' as const, label: 'None', desc: 'Default colors' },
                { value: 'protanopia' as const, label: 'Protanopia', desc: 'Red-blind' },
                { value: 'deuteranopia' as const, label: 'Deuteranopia', desc: 'Green-blind' },
                { value: 'tritanopia' as const, label: 'Tritanopia', desc: 'Blue-blind' }
              ].map((mode) => (
                <label
                  key={mode.value}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="colorBlindMode"
                      checked={colorBlindMode === mode.value}
                      onChange={() => setColorBlindMode(mode.value)}
                      className="w-4 h-4 text-green-600 focus:ring-green-500"
                    />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{mode.label}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{mode.desc}</div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            aria-labelledby="layout-heading"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Sidebar className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
              <h2 id="layout-heading" className="text-xl font-semibold text-gray-900 dark:text-white">
                Layout
              </h2>
            </div>

            <label className="flex items-center justify-between cursor-pointer group">
              <div>
                <div className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                  Collapse Sidebar by Default
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Start with a collapsed sidebar for more screen space
                </div>
              </div>
              <button
                role="switch"
                aria-checked={sidebarCollapsed}
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                  sidebarCollapsed ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    sidebarCollapsed ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          </section>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Keyboard Shortcuts
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Press <kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border border-blue-300 dark:border-gray-600 font-mono text-xs">?</kbd> to view all keyboard shortcuts
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}