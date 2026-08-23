import React from 'react';
import { ListFilter, Moon, Sun } from 'lucide-react';
import { NavTab } from './BottomNav';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface DesktopHeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({ activeTab, onTabChange }) => {
  const { settings, updateSettings } = useSettings();

  const toggleTheme = () => {
    triggerHaptic();
    updateSettings((prev) => ({
      ...prev,
      appearance: {
        theme: prev.appearance.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const isDarkMode =
    settings.appearance.theme === 'dark' ||
    (settings.appearance.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <header className="desktop-header">
      <div className="desktop-header-content">
        <div
          className="desktop-brand"
          onClick={() => {
            triggerHaptic();
            onTabChange('home');
          }}
          role="button"
          tabIndex={0}
        >
          <div className="desktop-brand-icon">
            <ListFilter size={18} strokeWidth={2.2} />
          </div>
          <span>Paprivo</span>
        </div>

        <nav className="desktop-nav-tabs">
          <button
            className={`desktop-nav-tab ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => {
              triggerHaptic();
              onTabChange('home');
            }}
            type="button"
          >
            Home
          </button>
          <button
            className={`desktop-nav-tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => {
              triggerHaptic();
              onTabChange('create');
            }}
            type="button"
          >
            Create
          </button>
          <button
            className={`desktop-nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              triggerHaptic();
              onTabChange('settings');
            }}
            type="button"
          >
            Settings
          </button>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            type="button"
            title="Toggle Dark Mode"
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
};
