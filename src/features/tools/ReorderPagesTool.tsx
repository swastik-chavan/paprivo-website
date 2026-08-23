import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { reorderPages, renderPdfThumbnails, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface ReorderPagesToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

interface PageItem {
  originalIndex: number;
  thumbnail: string;
  rotation: number;
}

export const ReorderPagesTool: React.FC<ReorderPagesToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    setLoadingThumbs(true);

    try {
      const count = await getPdfPageCount(selected);
      const thumbs = await renderPdfThumbnails(selected, 100);
      const items: PageItem[] = [];
      for (let i = 0; i < count; i++) {
        items.push({
          originalIndex: i,
          thumbnail: thumbs[i] || '',
          rotation: 0,
        });
      }
      setPages(items);
    } catch (err) {
      console.error(err);
      setError('Could not load PDF pages.');
    } finally {
      setLoadingThumbs(false);
    }
  };

  const movePage = (index: number, direction: 'left' | 'right') => {
    triggerHaptic();
    const target = direction === 'left' ? index - 1 : index + 1;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setPages(next);
  };

  const rotatePage = (index: number) => {
    triggerHaptic();
    const next = [...pages];
    next[index] = {
      ...next[index],
      rotation: (next[index].rotation + 90) % 360,
    };
    setPages(next);
  };

  const handleSaveOrder = async () => {
    if (!file || pages.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const orderIndices = pages.map((p) => p.originalIndex);
      const rotations: { [index: number]: number } = {};
      pages.forEach((p) => {
        if (p.rotation !== 0) {
          rotations[p.originalIndex] = p.rotation;
        }
      });

      const data = await reorderPages(file, orderIndices, rotations);
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to reorder pages.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData && file) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title="Reorder Pages" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="Pages Rearranged Successfully"
            filename={`reordered_${file.name}`}
            fileSizeText={`${sizeKb} KB • ${pages.length} pages`}
            onDownload={() => downloadFile(resultData, `reordered_${file.name}`)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
              setFile(null);
              setPages([]);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Reorder Pages" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to reorder"
            subtitle="Move pages left or right and adjust rotation"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Summary & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {pages.length} pages
                  </div>
                </div>
                <button
                  className="btn-secondary"
                  style={{ width: 'auto', padding: '6px 14px', height: 36 }}
                  onClick={() => setFile(null)}
                  type="button"
                >
                  Change
                </button>
              </div>

              <div className="options-card">
                <span className="option-label">Instructions</span>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Use the left/right arrow buttons on each card to reposition pages, and the rotation button to rotate individual pages by 90°.
                </div>
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton onClick={handleSaveOrder} loading={loading}>
                Save New Order
              </ActionButton>
            </div>

            {/* Right Column: Interactive Reordering Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Page Order ({pages.length})
              </div>
              {loadingThumbs ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Generating page previews...</span>
                </div>
              ) : (
                <div className="thumbnails-grid">
                  {pages.map((page, idx) => (
                    <div key={`${page.originalIndex}-${idx}`} className="thumbnail-card">
                      <div className="thumbnail-badge">
                        {idx + 1}
                      </div>
                      <img
                        src={page.thumbnail}
                        alt={`Page ${page.originalIndex + 1}`}
                        className="thumbnail-image"
                        style={{
                          transform: `rotate(${page.rotation}deg)`,
                          transition: 'transform 0.2s ease',
                        }}
                      />
                      <div className="thumbnail-footer" style={{ gap: 4, marginTop: 8 }}>
                        <button
                          className="subpage-back-btn"
                          style={{ width: 28, height: 28 }}
                          disabled={idx === 0}
                          onClick={() => movePage(idx, 'left')}
                          title="Move Left"
                          type="button"
                        >
                          <ArrowLeft size={13} />
                        </button>
                        <button
                          className="subpage-back-btn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => rotatePage(idx)}
                          title="Rotate 90°"
                          type="button"
                        >
                          <RotateCw size={13} />
                        </button>
                        <button
                          className="subpage-back-btn"
                          style={{ width: 28, height: 28 }}
                          disabled={idx === pages.length - 1}
                          onClick={() => movePage(idx, 'right')}
                          title="Move Right"
                          type="button"
                        >
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
