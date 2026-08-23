import React from 'react';
import { triggerHaptic } from '../../store/settingsStore';

interface ActionButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit';
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  className = '',
  type = 'button',
}) => {
  const handleClick = () => {
    if (disabled || loading) return;
    triggerHaptic();
    onClick();
  };

  const variantClass =
    variant === 'danger' ? 'btn-secondary btn-danger' : variant === 'secondary' ? 'btn-secondary' : 'btn-primary';

  return (
    <button
      className={`${variantClass} ${className}`}
      onClick={handleClick}
      disabled={disabled || loading}
      type={type}
    >
      {loading ? (
        <div
          style={{
            width: 20,
            height: 20,
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
};
