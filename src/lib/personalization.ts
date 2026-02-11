import { supabase } from './supabase';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'x-large';
  reducedMotion: boolean;
  language: string;
  dashboardLayout: {
    order: number[];
    widgets: string[];
  };
  colorBlindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  sidebarCollapsed: boolean;
  operatingZones?: string[];
  eventPreferences?: Record<string, any>;
  minimumRevenueThreshold?: number;
  notificationSettings?: {
    sms: boolean;
    push: boolean;
    email: boolean;
  };
  businessHours?: Record<string, any>;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  highContrast: false,
  fontSize: 'medium',
  reducedMotion: false,
  language: 'en',
  dashboardLayout: {
    order: [0, 1, 2],
    widgets: ['analytics', 'recent_scans', 'quick_actions']
  },
  colorBlindMode: 'none',
  sidebarCollapsed: false,
  minimumRevenueThreshold: 500,
  notificationSettings: {
    sms: false,
    push: true,
    email: true
  }
};

export async function getUserPreferences(userId: string): Promise<UserPreferences> {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      await createUserPreferences(userId, DEFAULT_PREFERENCES);
      return DEFAULT_PREFERENCES;
    }

    return {
      theme: data.theme || DEFAULT_PREFERENCES.theme,
      highContrast: data.high_contrast ?? DEFAULT_PREFERENCES.highContrast,
      fontSize: data.font_size || DEFAULT_PREFERENCES.fontSize,
      reducedMotion: data.reduced_motion ?? DEFAULT_PREFERENCES.reducedMotion,
      language: data.language || DEFAULT_PREFERENCES.language,
      dashboardLayout: data.dashboard_layout || DEFAULT_PREFERENCES.dashboardLayout,
      colorBlindMode: data.color_blind_mode || DEFAULT_PREFERENCES.colorBlindMode,
      sidebarCollapsed: data.sidebar_collapsed ?? DEFAULT_PREFERENCES.sidebarCollapsed,
      operatingZones: data.operating_zones,
      eventPreferences: data.event_preferences,
      minimumRevenueThreshold: data.minimum_revenue_threshold,
      notificationSettings: data.notification_settings || DEFAULT_PREFERENCES.notificationSettings,
      businessHours: data.business_hours
    };
  } catch (error) {
    console.error('Failed to get user preferences:', error);
    return DEFAULT_PREFERENCES;
  }
}

export async function createUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('user_preferences')
      .insert({
        user_id: userId,
        theme: preferences.theme || DEFAULT_PREFERENCES.theme,
        high_contrast: preferences.highContrast ?? DEFAULT_PREFERENCES.highContrast,
        font_size: preferences.fontSize || DEFAULT_PREFERENCES.fontSize,
        reduced_motion: preferences.reducedMotion ?? DEFAULT_PREFERENCES.reducedMotion,
        language: preferences.language || DEFAULT_PREFERENCES.language,
        dashboard_layout: preferences.dashboardLayout || DEFAULT_PREFERENCES.dashboardLayout,
        color_blind_mode: preferences.colorBlindMode || DEFAULT_PREFERENCES.colorBlindMode,
        sidebar_collapsed: preferences.sidebarCollapsed ?? DEFAULT_PREFERENCES.sidebarCollapsed,
        operating_zones: preferences.operatingZones,
        event_preferences: preferences.eventPreferences,
        minimum_revenue_threshold: preferences.minimumRevenueThreshold,
        notification_settings: preferences.notificationSettings || DEFAULT_PREFERENCES.notificationSettings,
        business_hours: preferences.businessHours
      });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to create user preferences:', error);
    throw error;
  }
}

export async function updateUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<void> {
  try {
    const updateData: Record<string, any> = {};

    if (preferences.theme) updateData.theme = preferences.theme;
    if (preferences.highContrast !== undefined) updateData.high_contrast = preferences.highContrast;
    if (preferences.fontSize) updateData.font_size = preferences.fontSize;
    if (preferences.reducedMotion !== undefined) updateData.reduced_motion = preferences.reducedMotion;
    if (preferences.language) updateData.language = preferences.language;
    if (preferences.dashboardLayout) updateData.dashboard_layout = preferences.dashboardLayout;
    if (preferences.colorBlindMode) updateData.color_blind_mode = preferences.colorBlindMode;
    if (preferences.sidebarCollapsed !== undefined) updateData.sidebar_collapsed = preferences.sidebarCollapsed;
    if (preferences.operatingZones) updateData.operating_zones = preferences.operatingZones;
    if (preferences.eventPreferences) updateData.event_preferences = preferences.eventPreferences;
    if (preferences.minimumRevenueThreshold) updateData.minimum_revenue_threshold = preferences.minimumRevenueThreshold;
    if (preferences.notificationSettings) updateData.notification_settings = preferences.notificationSettings;
    if (preferences.businessHours) updateData.business_hours = preferences.businessHours;

    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('user_preferences')
      .update(updateData)
      .eq('user_id', userId);

    if (error) throw error;

    applyPreferences(preferences);
  } catch (error) {
    console.error('Failed to update user preferences:', error);
    throw error;
  }
}

export function applyPreferences(preferences: Partial<UserPreferences>): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  if (preferences.theme) {
    root.classList.remove('light', 'dark');
    if (preferences.theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(preferences.theme);
    }
  }

  if (preferences.highContrast !== undefined) {
    root.classList.toggle('high-contrast', preferences.highContrast);
  }

  if (preferences.fontSize) {
    root.classList.remove('text-sm', 'text-base', 'text-lg', 'text-xl');
    const sizeClasses = {
      small: 'text-sm',
      medium: 'text-base',
      large: 'text-lg',
      'x-large': 'text-xl'
    };
    root.classList.add(sizeClasses[preferences.fontSize]);
  }

  if (preferences.reducedMotion !== undefined) {
    root.classList.toggle('reduce-motion', preferences.reducedMotion);
  }

  if (preferences.colorBlindMode) {
    root.classList.remove('protanopia', 'deuteranopia', 'tritanopia');
    if (preferences.colorBlindMode !== 'none') {
      root.classList.add(preferences.colorBlindMode);
    }
  }
}

export async function loadAndApplyPreferences(userId: string): Promise<UserPreferences> {
  const preferences = await getUserPreferences(userId);
  applyPreferences(preferences);
  return preferences;
}

export function getSmartDefaults(userHistory: {
  mostUsedFeatures: string[];
  averageSessionTime: number;
  preferredTimeOfDay: 'morning' | 'afternoon' | 'evening';
}): Partial<UserPreferences> {
  const defaults: Partial<UserPreferences> = {};

  if (userHistory.averageSessionTime > 3600) {
    defaults.theme = 'dark';
  }

  if (userHistory.preferredTimeOfDay === 'evening') {
    defaults.theme = 'dark';
    defaults.reducedMotion = true;
  }

  if (userHistory.mostUsedFeatures.includes('analytics')) {
    defaults.dashboardLayout = {
      order: [0, 1, 2],
      widgets: ['analytics', 'quick_actions', 'recent_scans']
    };
  }

  return defaults;
}

export function applyColorBlindMode(mode: string): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  const filters = {
    protanopia: 'url(#protanopia-filter)',
    deuteranopia: 'url(#deuteranopia-filter)',
    tritanopia: 'url(#tritanopia-filter)',
    none: 'none'
  };

  root.style.filter = filters[mode as keyof typeof filters] || 'none';
}

export function getFontSizeMultiplier(size: string): number {
  const multipliers = {
    small: 0.875,
    medium: 1,
    large: 1.125,
    'x-large': 1.25
  };

  return multipliers[size as keyof typeof multipliers] || 1;
}

export function shouldReduceMotion(): boolean {
  if (typeof window === 'undefined') return false;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const userPreference = document.documentElement.classList.contains('reduce-motion');

  return prefersReduced || userPreference;
}

export function getAccessibilityCSS(): string {
  return `
    .high-contrast {
      --tw-text-opacity: 1;
      --tw-border-opacity: 1;
    }

    .high-contrast * {
      text-shadow: none !important;
      box-shadow: none !important;
    }

    .high-contrast button,
    .high-contrast a {
      border: 2px solid currentColor !important;
    }

    .reduce-motion *,
    .reduce-motion *::before,
    .reduce-motion *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }

    :focus-visible {
      outline: 3px solid #00D9FF !important;
      outline-offset: 2px !important;
    }

    .protanopia {
      filter: url(#protanopia-filter);
    }

    .deuteranopia {
      filter: url(#deuteranopia-filter);
    }

    .tritanopia {
      filter: url(#tritanopia-filter);
    }
  `;
}

export function injectColorBlindFilters(): void {
  if (typeof document === 'undefined') return;

  const existingSvg = document.getElementById('colorblind-filters');
  if (existingSvg) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'colorblind-filters';
  svg.style.position = 'absolute';
  svg.style.width = '0';
  svg.style.height = '0';

  svg.innerHTML = `
    <defs>
      <filter id="protanopia-filter">
        <feColorMatrix type="matrix" values="
          0.567, 0.433, 0,     0, 0
          0.558, 0.442, 0,     0, 0
          0,     0.242, 0.758, 0, 0
          0,     0,     0,     1, 0"/>
      </filter>
      <filter id="deuteranopia-filter">
        <feColorMatrix type="matrix" values="
          0.625, 0.375, 0,   0, 0
          0.7,   0.3,   0,   0, 0
          0,     0.3,   0.7, 0, 0
          0,     0,     0,   1, 0"/>
      </filter>
      <filter id="tritanopia-filter">
        <feColorMatrix type="matrix" values="
          0.95, 0.05,  0,     0, 0
          0,    0.433, 0.567, 0, 0
          0,    0.475, 0.525, 0, 0
          0,    0,     0,     1, 0"/>
      </filter>
    </defs>
  `;

  document.body.appendChild(svg);
}
