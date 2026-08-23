import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { triggerHaptic } from '../../store/settingsStore';

interface SubpageHeaderProps {
  title: string;
  onBack: () => void;
  rightAction?: React.ReactNode;
}

export const SubpageHeader: React.FC<SubpageHeaderProps> = ({
  title,
  onBack,
  rightAction,
}) => {
  const handleBack = () => {
    triggerHaptic();
    onBack();
  };

  return (
    <div className="subpage-topbar">
      <button
        className="subpage-back-btn"
        onClick={handleBack}
        type="button"
        aria-label="Go back"
      >
        <ArrowLeft size={20} strokeWidth={2.2} />
      </button>
      <h2 className="subpage-title">{title}</h2>
      {rightAction && <div style={{ marginLeft: 'auto' }}>{rightAction}</div>}
    </div>
  );
};
