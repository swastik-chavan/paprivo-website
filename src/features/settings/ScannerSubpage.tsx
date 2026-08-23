import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface ScannerSubpageProps {
  onBack: () => void;
}

export const ScannerSubpage: React.FC<ScannerSubpageProps> = ({ onBack }) => {
  const { settings, updateSettings } = useSettings();

  return (
    <div>
      <SubpageHeader title="Scanner" onBack={onBack} />
      <div className="tool-workspace">
        <div className="options-card">
          <div className="option-row">
            <div>
              <span className="option-label">Default Document Filter</span>
              <div className="option-desc">Auto-applied processing on camera captures</div>
            </div>
            <div className="segment-control">
              {(['bw', 'grayscale', 'color', 'original'] as const).map((f) => (
                <button
                  key={f}
                  className={`segment-btn ${settings.scanner.defaultFilter === f ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    updateSettings((prev) => ({
                      ...prev,
                      scanner: { ...prev.scanner, defaultFilter: f },
                    }));
                  }}
                  type="button"
                >
                  {f === 'bw' ? 'B&W' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="option-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <span className="option-label">Camera Resolution</span>
              <div className="option-desc">Prefer high-definition capture when available</div>
            </div>
            <div className="segment-control">
              {(['high', 'standard'] as const).map((r) => (
                <button
                  key={r}
                  className={`segment-btn ${settings.scanner.cameraResolution === r ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    updateSettings((prev) => ({
                      ...prev,
                      scanner: { ...prev.scanner, cameraResolution: r },
                    }));
                  }}
                  type="button"
                >
                  {r === 'high' ? 'High (1080p)' : 'Standard'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
