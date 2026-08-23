import { useState, useEffect } from 'react';

export interface AppSettings {
  appearance: {
    theme: 'light' | 'dark' | 'system';
  };
  animations: {
    enabled: boolean;
    speed: 'normal' | 'fast' | 'off';
  };
  haptics: {
    enabled: boolean;
  };
  pdf: {
    defaultPageSize: 'A4' | 'LETTER' | 'LEGAL' | 'AUTO';
    defaultCompression: 'high' | 'medium' | 'low';
    defaultMargins: 'none' | 'small' | 'large';
    author: string;
  };
  reader: {
    defaultZoom: 'fit-width' | 'fit-page' | '100';
    continuousScroll: boolean;
    showThumbnails: boolean;
  };
  scanner: {
    defaultFilter: 'bw' | 'grayscale' | 'color' | 'original';
    cameraResolution: 'high' | 'standard';
  };
  privacy: {
    clearCacheOnClose: boolean;
  };
}

const DEFAULT_SETTINGS: AppSettings = {
  appearance: {
    theme: 'system',
  },
  animations: {
    enabled: true,
    speed: 'normal',
  },
  haptics: {
    enabled: true,
  },
  pdf: {
    defaultPageSize: 'A4',
    defaultCompression: 'medium',
    defaultMargins: 'small',
    author: '',
  },
  reader: {
    defaultZoom: 'fit-width',
    continuousScroll: true,
    showThumbnails: true,
  },
  scanner: {
    defaultFilter: 'bw',
    cameraResolution: 'high',
  },
  privacy: {
    clearCacheOnClose: false,
  },
};

const STORAGE_KEY = 'paprivo_settings_v1';

export function getStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage:', e);
  }
}

export function triggerHaptic() {
  const settings = getStoredSettings();
  if (settings.haptics.enabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(10);
    } catch {
      // Ignore vibration errors
    }
  }
}

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings>(getStoredSettings);

  useEffect(() => {
    // Apply theme
    const theme = settings.appearance.theme;
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      const meta = document.getElementById('theme-color-meta');
      if (meta) meta.setAttribute('content', '#000000');
    } else {
      document.documentElement.removeAttribute('data-theme');
      const meta = document.getElementById('theme-color-meta');
      if (meta) meta.setAttribute('content', '#ffffff');
    }
  }, [settings.appearance.theme]);

  const updateSettings = (updater: (prev: AppSettings) => AppSettings) => {
    setSettingsState((prev) => {
      const next = updater(prev);
      saveSettings(next);
      return next;
    });
  };

  return { settings, updateSettings };
}
