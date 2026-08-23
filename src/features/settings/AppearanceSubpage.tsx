import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface AppearanceSubpageProps {
  onBack: () => void;
}

export const AppearanceSubpage: React.FC<AppearanceSubpageProps> = ({ onBack }) => {
  const { settings, updateSettings } = useSettings();
  const currentTheme = settings.appearance.theme;

  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    triggerHaptic();
    updateSettings((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        theme,
      },
    }));
  };

  return (
    <div>
      <SubpageHeader title="Appearance" onBack={onBack} />
      <div className="tool-workspace">
        <div className="section-header" style={{ padding: '0 4px 8px 4px' }}>Theme Preference</div>
        <div className="options-card">
          {[
            { id: 'system', title: 'System Default', desc: 'Match your operating system appearance' },
            { id: 'light', title: 'Light Mode', desc: 'Clean white minimal aesthetic' },
            { id: 'dark', title: 'Dark Mode', desc: 'OLED pure dark background' },
          ].map((item) => (
            <div
              key={item.id}
              onClick={() => setTheme(item.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: currentTheme === item.id ? 'var(--bg-primary)' : 'transparent',
                border: currentTheme === item.id ? '1px solid var(--accent-primary)' : '1px solid transparent',
                cursor: 'pointer',
                boxShadow: currentTheme === item.id ? 'var(--shadow-subtle)' : 'none',
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{item.desc}</div>
              </div>
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  border: `2px solid ${currentTheme === item.id ? 'var(--accent-primary)' : 'var(--border-medium)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {currentTheme === item.id && (
                  <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
