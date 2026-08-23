import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface AnimationsSubpageProps {
  onBack: () => void;
}

export const AnimationsSubpage: React.FC<AnimationsSubpageProps> = ({ onBack }) => {
  const { settings, updateSettings } = useSettings();

  const toggleEnabled = (enabled: boolean) => {
    triggerHaptic();
    updateSettings((prev) => ({
      ...prev,
      animations: { ...prev.animations, enabled },
    }));
  };

  const setSpeed = (speed: 'normal' | 'fast' | 'off') => {
    triggerHaptic();
    updateSettings((prev) => ({
      ...prev,
      animations: { ...prev.animations, speed },
    }));
  };

  return (
    <div>
      <SubpageHeader title="Animations" onBack={onBack} />
      <div className="tool-workspace">
        <div className="options-card">
          <div className="option-row">
            <div>
              <span className="option-label">Interface Animations</span>
              <div className="option-desc">Smooth transitions between screens and tools</div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.animations.enabled}
                onChange={(e) => toggleEnabled(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          {settings.animations.enabled && (
            <div className="option-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
              <div>
                <span className="option-label">Transition Speed</span>
                <div className="option-desc">Control page switch duration</div>
              </div>
              <div className="segment-control">
                {(['normal', 'fast', 'off'] as const).map((s) => (
                  <button
                    key={s}
                    className={`segment-btn ${settings.animations.speed === s ? 'active' : ''}`}
                    onClick={() => setSpeed(s)}
                    type="button"
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
