import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface PdfSettingsSubpageProps {
  onBack: () => void;
}

export const PdfSettingsSubpage: React.FC<PdfSettingsSubpageProps> = ({ onBack }) => {
  const { settings, updateSettings } = useSettings();

  return (
    <div>
      <SubpageHeader title="PDF Settings" onBack={onBack} />
      <div className="tool-workspace">
        <div className="options-card">
          <div className="option-row">
            <div>
              <span className="option-label">Default Page Size</span>
              <div className="option-desc">Used for new PDF conversions and blank pages</div>
            </div>
            <div className="segment-control">
              {(['A4', 'LETTER', 'LEGAL'] as const).map((s) => (
                <button
                  key={s}
                  className={`segment-btn ${settings.pdf.defaultPageSize === s ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    updateSettings((prev) => ({
                      ...prev,
                      pdf: { ...prev.pdf, defaultPageSize: s },
                    }));
                  }}
                  type="button"
                >
                  {s === 'LETTER' ? 'Letter' : s}
                </button>
              ))}
            </div>
          </div>

          <div className="option-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <span className="option-label">Default Margins</span>
              <div className="option-desc">Margin width for image and text conversions</div>
            </div>
            <div className="segment-control">
              {(['none', 'small', 'large'] as const).map((m) => (
                <button
                  key={m}
                  className={`segment-btn ${settings.pdf.defaultMargins === m ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    updateSettings((prev) => ({
                      ...prev,
                      pdf: { ...prev.pdf, defaultMargins: m },
                    }));
                  }}
                  type="button"
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <label className="option-label" style={{ display: 'block', marginBottom: 6 }}>
              Default Author / Metadata
            </label>
            <input
              className="custom-input"
              value={settings.pdf.author}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  pdf: { ...prev.pdf, author: e.target.value },
                }))
              }
              placeholder="Your name or organization"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
