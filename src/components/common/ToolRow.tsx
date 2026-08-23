import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ToolIcon, IconType } from './ToolIcon';
import { triggerHaptic } from '../../store/settingsStore';

interface ToolRowProps {
  icon: IconType;
  title: string;
  description: string;
  onClick: () => void;
  showChevron?: boolean;
  isPrimary?: boolean;
  className?: string;
}

export const ToolRow: React.FC<ToolRowProps> = ({
  icon,
  title,
  description,
  onClick,
  showChevron = true,
  isPrimary = false,
  className = '',
}) => {
  const handleClick = () => {
    triggerHaptic();
    onClick();
  };

  return (
    <button
      className={`tool-row ${isPrimary ? 'primary-highlight' : ''} ${className}`}
      onClick={handleClick}
      type="button"
    >
      <ToolIcon type={icon} />
      <div className="tool-text-container">
        <div className="tool-title">{title}</div>
        <div className="tool-description">{description}</div>
      </div>
      {showChevron && <ChevronRight className="tool-chevron" size={16} strokeWidth={2} />}
    </button>
  );
};
