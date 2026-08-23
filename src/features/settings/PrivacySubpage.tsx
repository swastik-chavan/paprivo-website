import React, { useState } from 'react';
import { ShieldCheck, Trash2, Check } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { ActionButton } from '../../components/common/ActionButton';
import { triggerHaptic } from '../../store/settingsStore';

interface PrivacySubpageProps {
  onBack: () => void;
}

export const PrivacySubpage: React.FC<PrivacySubpageProps> = ({ onBack }) => {
  const [cleared, setCleared] = useState(false);

  const handleClearCache = () => {
    triggerHaptic();
    try {
      // Clear temporary items in sessionStorage or caches
      sessionStorage.clear();
      setCleared(true);
      setTimeout(() => setCleared(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <SubpageHeader title="Privacy" onBack={onBack} />
      <div className="tool-workspace">
        {/* Privacy Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '28px 20px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: 'rgba(52, 199, 89, 0.12)',
              color: 'var(--accent-green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={28} strokeWidth={2.2} />
          </div>

          <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
            100% Client-Side Processing
          </h3>

          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            All PDF manipulation, document conversion, scanning, and image processing execute
            exclusively inside your web browser. Your documents and photos never leave your device.
          </p>
        </div>

        <div className="section-header" style={{ padding: '8px 4px 4px 4px' }}>Local Storage & Cache</div>
        <div className="options-card">
          <div className="option-row">
            <div>
              <div className="option-label">Clear Temporary Cache</div>
              <div className="option-desc">Remove local preview thumbnails and temporary data</div>
            </div>
            <button
              className="btn-secondary"
              style={{ width: 'auto', padding: '6px 14px', height: 36, fontSize: 13 }}
              onClick={handleClearCache}
              type="button"
            >
              {cleared ? <Check size={14} color="var(--accent-green)" /> : <Trash2 size={14} />}
              {cleared ? 'Cleared' : 'Clear Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
