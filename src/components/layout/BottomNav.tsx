import React from 'react';
import { Home, PlusCircle, Settings } from 'lucide-react';
import { triggerHaptic } from '../../store/settingsStore';

export type NavTab = 'home' | 'create' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const handleTabClick = (tab: NavTab) => {
    triggerHaptic();
    onTabChange(tab);
  };

  return (
    <nav className="mobile-bottom-nav">
      <button
        className={`nav-tab-item ${activeTab === 'home' ? 'active' : ''}`}
        onClick={() => handleTabClick('home')}
        type="button"
        aria-label="Home"
      >
        <Home className="nav-icon" strokeWidth={activeTab === 'home' ? 2.4 : 1.8} />
        <span className="nav-label">Home</span>
      </button>

      <button
        className={`nav-tab-item ${activeTab === 'create' ? 'active' : ''}`}
        onClick={() => handleTabClick('create')}
        type="button"
        aria-label="Create"
      >
        <PlusCircle className="nav-icon" strokeWidth={activeTab === 'create' ? 2.4 : 1.8} />
        <span className="nav-label">Create</span>
      </button>

      <button
        className={`nav-tab-item ${activeTab === 'settings' ? 'active' : ''}`}
        onClick={() => handleTabClick('settings')}
        type="button"
        aria-label="Settings"
      >
        <Settings className="nav-icon" strokeWidth={activeTab === 'settings' ? 2.4 : 1.8} />
        <span className="nav-label">Settings</span>
      </button>
    </nav>
  );
};
