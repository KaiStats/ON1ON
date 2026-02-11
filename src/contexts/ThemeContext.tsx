import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

export type Theme = 'light' | 'dark' | 'auto';
export type FontSize = 'small' | 'medium' | 'large' | 'x-large';
export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';

interface ThemePreferences {
  theme: Theme;
  highContrast: boolean;
  fontSize: FontSize;
  reducedMotion: boolean;
  colorBlindMode: ColorBlindMode;
  sidebarCollapsed: boolean;
}

interface ThemeContextType extends ThemePreferences {
  actualTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => Promise<void>;
  setHighContrast: (enabled: boolean) => Promise<void>;
  setFontSize: (size: FontSize) => Promise<void>;
  setReducedMotion: (enabled: boolean) => Promise<void>;
  setColorBlindMode: (mode: ColorBlindMode) => Promise<void>;
  setSidebarCollapsed: (collapsed: boolean) => Promise<void>;
  loading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const defaultPreferences: ThemePreferences = {
  theme: 'auto',
  highContrast: false,
  fontSize: 'medium',
  reducedMotion: false,
  colorBlindMode: 'none',
  sidebarCollapsed: false
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<ThemePreferences>(defaultPreferences);
  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>('light');
  const [loading, setLoading] = useState(true);

  const resolveActualTheme = (theme: Theme): 'light' | 'dark' => {
    if (theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  };

  useEffect(() => {
    loadPreferences();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (preferences.theme === 'auto') {
        setActualTheme(mediaQuery.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [preferences.theme]);

  useEffect(() => {
    applyTheme();
  }, [preferences, actualTheme]);

  async function loadPreferences() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('user_preferences')
        .select('theme, high_contrast, font_size, reduced_motion, color_blind_mode, sidebar_collapsed')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const prefs: ThemePreferences = {
          theme: data.theme as Theme,
          highContrast: data.high_contrast,
          fontSize: data.font_size as FontSize,
          reducedMotion: data.reduced_motion,
          colorBlindMode: data.color_blind_mode as ColorBlindMode,
          sidebarCollapsed: data.sidebar_collapsed
        };
        setPreferences(prefs);
        setActualTheme(resolveActualTheme(prefs.theme));
      } else {
        await supabase
          .from('user_preferences')
          .insert({
            user_id: user.id,
            ...defaultPreferences
          });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updatePreference(updates: Partial<ThemePreferences>) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const newPrefs = { ...preferences, ...updates };
      setPreferences(newPrefs);

      if (updates.theme !== undefined) {
        setActualTheme(resolveActualTheme(updates.theme));
      }

      const dbUpdates: Record<string, any> = {};
      if (updates.theme !== undefined) dbUpdates.theme = updates.theme;
      if (updates.highContrast !== undefined) dbUpdates.high_contrast = updates.highContrast;
      if (updates.fontSize !== undefined) dbUpdates.font_size = updates.fontSize;
      if (updates.reducedMotion !== undefined) dbUpdates.reduced_motion = updates.reducedMotion;
      if (updates.colorBlindMode !== undefined) dbUpdates.color_blind_mode = updates.colorBlindMode;
      if (updates.sidebarCollapsed !== undefined) dbUpdates.sidebar_collapsed = updates.sidebarCollapsed;

      await supabase
        .from('user_preferences')
        .update(dbUpdates)
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error updating preference:', error);
    }
  }

  function applyTheme() {
    const root = document.documentElement;

    root.setAttribute('data-theme', actualTheme);
    root.setAttribute('data-high-contrast', preferences.highContrast.toString());
    root.setAttribute('data-font-size', preferences.fontSize);
    root.setAttribute('data-reduced-motion', preferences.reducedMotion.toString());
    root.setAttribute('data-color-blind-mode', preferences.colorBlindMode);

    if (preferences.reducedMotion) {
      root.style.setProperty('--transition-speed', '0ms');
      root.style.setProperty('--animation-duration', '0ms');
    } else {
      root.style.setProperty('--transition-speed', '200ms');
      root.style.setProperty('--animation-duration', '300ms');
    }

    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
      'x-large': '20px'
    };
    root.style.setProperty('--base-font-size', fontSizeMap[preferences.fontSize]);
  }

  const value: ThemeContextType = {
    ...preferences,
    actualTheme,
    setTheme: (theme) => updatePreference({ theme }),
    setHighContrast: (highContrast) => updatePreference({ highContrast }),
    setFontSize: (fontSize) => updatePreference({ fontSize }),
    setReducedMotion: (reducedMotion) => updatePreference({ reducedMotion }),
    setColorBlindMode: (colorBlindMode) => updatePreference({ colorBlindMode }),
    setSidebarCollapsed: (sidebarCollapsed) => updatePreference({ sidebarCollapsed }),
    loading
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}