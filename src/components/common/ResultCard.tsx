import React from 'react';
import { Check, Download, Eye, RotateCcw } from 'lucide-react';
import { ActionButton } from './ActionButton';

interface ResultCardProps {
  title?: string;
  filename: string;
  fileSizeText?: string;
  savedPercent?: number;
  onDownload: () => void;
  onOpenViewer?: () => void;
  onReset: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  title = 'Processing Complete',
  filename,
  fileSizeText,
  savedPercent,
  onDownload,
  onOpenViewer,
  onReset,
}) => {
  return (
    <div className="result-card">
      <div className="result-icon-success">
        <Check size={32} strokeWidth={2.5} />
      </div>

      <div>
        <h3 className="result-title">{title}</h3>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
          {filename}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {fileSizeText && (
          <div className="result-meta-badge">
            <span>Size:</span>
            <strong>{fileSizeText}</strong>
          </div>
        )}
        {typeof savedPercent === 'number' && savedPercent > 0 && (
          <div
            className="result-meta-badge"
            style={{ color: 'var(--accent-green)', backgroundColor: 'rgba(52, 199, 89, 0.1)' }}
          >
            <span>Saved:</span>
            <strong>-{savedPercent}%</strong>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 8 }}>
        <ActionButton onClick={onDownload} icon={<Download size={18} />}>
          Download File
        </ActionButton>

        {onOpenViewer && (
          <ActionButton
            onClick={onOpenViewer}
            variant="secondary"
            icon={<Eye size={18} />}
          >
            Open in PDF Viewer
          </ActionButton>
        )}

        <ActionButton
          onClick={onReset}
          variant="secondary"
          icon={<RotateCcw size={18} />}
        >
          Process Another
        </ActionButton>
      </div>
    </div>
  );
};
