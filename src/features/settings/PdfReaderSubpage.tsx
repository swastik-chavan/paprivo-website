import React from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { useSettings, triggerHaptic } from '../../store/settingsStore';

interface PdfReaderSubpageProps {
  onBack: () => void;
}

export const PdfReaderSubpage: React.FC<PdfReaderSubpageProps> = ({ onBack }) => {
  const { settings, updateSettings } = useSettings();

  return (
    <div>
      <SubpageHeader title="PDF Reader" onBack={onBack} />
      <div className="tool-workspace">
        <div className="options-card">
          <div className="option-row">
            <div>
              <span className="option-label">Default Zoom Mode</span>
              <div className="option-desc">How pages scale on initial document open</div>
            </div>
            <div className="segment-control">
              {[
                { id: 'fit-width', label: 'Width' },
                { id: 'fit-page', label: 'Page' },
                { id: '100', label: '100%' },
              ].map((item) => (
                <button
                  key={item.id}
                  className={`segment-btn ${settings.reader.defaultZoom === item.id ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    updateSettings((prev) => ({
                      ...prev,
                      reader: { ...prev.reader, defaultZoom: item.id as any },
                    }));
                  }}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="option-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <span className="option-label">Show Thumbnails by Default</span>
              <div className="option-desc">Display page navigation drawer automatically</div>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.reader.showThumbnails}
                onChange={(e) => {
                  triggerHaptic();
                  updateSettings((prev) => ({
                    ...prev,
                    reader: { ...prev.reader, showThumbnails: e.target.checked },
                  }));
                }}
              />
              <span className="slider" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
