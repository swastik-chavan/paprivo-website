import React, { useState } from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { createBlankPdf, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface BlankPdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const BlankPdfTool: React.FC<BlankPdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [pageCount, setPageCount] = useState<number>(1);
  const [pageSize, setPageSize] = useState<string>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pattern, setPattern] = useState<'blank' | 'lined' | 'grid' | 'dotgrid' | 'dark' | 'sepia'>('blank');
  const [loading, setLoading] = useState<boolean>(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);

  const handleCreateBlank = async () => {
    setLoading(true);
    try {
      const data = await createBlankPdf({
        pageCount,
        pageSize,
        orientation,
        pattern,
      });
      setResultData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (resultData) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);
    const filename = `blank_${pattern}_${pageCount}p.pdf`;

    return (
      <div>
        <SubpageHeader title="Blank PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="Blank PDF Created"
            filename={filename}
            fileSizeText={`${sizeKb} KB • ${pageCount} pages`}
            onDownload={() => downloadFile(resultData, filename)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => setResultData(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Blank PDF" onBack={onBack} />
      <div className="tool-workspace">
        <div className="tool-workspace-split">
          {/* Left Column: Page Specs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="options-card">
              <div className="option-row">
                <span className="option-label">Number of Pages</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="subpage-back-btn"
                    style={{ width: 32, height: 32 }}
                    disabled={pageCount <= 1}
                    onClick={() => {
                      triggerHaptic();
                      setPageCount(Math.max(1, pageCount - 1));
                    }}
                    type="button"
                  >
                    -
                  </button>
                  <span style={{ fontSize: 15, fontWeight: 700, minWidth: 32, textAlign: 'center' }}>
                    {pageCount}
                  </span>
                  <button
                    className="subpage-back-btn"
                    style={{ width: 32, height: 32 }}
                    disabled={pageCount >= 100}
                    onClick={() => {
                      triggerHaptic();
                      setPageCount(Math.min(100, pageCount + 1));
                    }}
                    type="button"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="option-row">
                <span className="option-label">Page Size</span>
                <div className="segment-control">
                  {['A4', 'LETTER', 'A5', 'SQUARE'].map((s) => (
                    <button
                      key={s}
                      className={`segment-btn ${pageSize === s ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setPageSize(s);
                      }}
                      type="button"
                    >
                      {s === 'LETTER' ? 'Letter' : s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-row">
                <span className="option-label">Orientation</span>
                <div className="segment-control">
                  {(['portrait', 'landscape'] as const).map((o) => (
                    <button
                      key={o}
                      className={`segment-btn ${orientation === o ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setOrientation(o);
                      }}
                      type="button"
                    >
                      {o.charAt(0).toUpperCase() + o.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <ActionButton onClick={handleCreateBlank} loading={loading}>
              Create Blank PDF ({pageCount} {pageCount === 1 ? 'Page' : 'Pages'})
            </ActionButton>
          </div>

          {/* Right Column: Paper Pattern Selection */}
          <div>
            <div className="section-header" style={{ padding: '0 0 12px 0' }}>Choose Paper Pattern</div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: 12,
              }}
            >
              {[
                { id: 'blank', label: 'Plain White', desc: 'Clean empty canvas' },
                { id: 'lined', label: 'Lined / Ruled', desc: 'For notes & writing' },
                { id: 'grid', label: 'Graph Grid', desc: '5mm math / chart grid' },
                { id: 'dotgrid', label: 'Dot Grid', desc: 'Bullet journal style' },
                { id: 'dark', label: 'Dark Mode', desc: 'Black paper canvas' },
                { id: 'sepia', label: 'Sepia Paper', desc: 'Warm vintage tone' },
              ].map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    triggerHaptic();
                    setPattern(p.id as any);
                  }}
                  style={{
                    padding: '16px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: pattern === p.id ? 'var(--bg-primary)' : 'var(--bg-secondary)',
                    border: pattern === p.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: pattern === p.id ? 'var(--shadow-subtle)' : 'none',
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {p.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {p.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
