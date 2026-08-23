import React, { useState } from 'react';
import { RotateCw, RotateCcw } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { rotatePages, renderPdfThumbnails, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface RotatePdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const RotatePdfTool: React.FC<RotatePdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [rotations, setRotations] = useState<{ [index: number]: number }>({});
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
      setPageCount(count);
      setRotations({});

      const thumbs = await renderPdfThumbnails(selected, 100);
      setThumbnails(thumbs);
    } catch (err) {
      console.error(err);
      setError('Could not load PDF pages.');
    } finally {
      setLoadingThumbs(false);
    }
  };

  const rotateSingle = (index: number, angle: number) => {
    triggerHaptic();
    setRotations((prev) => ({
      ...prev,
      [index]: ((prev[index] || 0) + angle + 360) % 360,
    }));
  };

  const rotateAll = (angle: number) => {
    triggerHaptic();
    const next: { [index: number]: number } = {};
    for (let i = 0; i < pageCount; i++) {
      next[i] = (((rotations[i] || 0) + angle) % 360 + 360) % 360;
    }
    setRotations(next);
  };

  const handleSaveRotations = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const data = await rotatePages(file, rotations);
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to rotate pages.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData && file) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title="Rotate PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDF Rotated Successfully"
            filename={`rotated_${file.name}`}
            fileSizeText={`${sizeKb} KB • ${pageCount} pages`}
            onDownload={() => downloadFile(resultData, `rotated_${file.name}`)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
              setFile(null);
              setRotations({});
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Rotate PDF" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to rotate"
            subtitle="Rotate all or individual pages"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Global Controls & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {pageCount} total pages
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

              {/* Global Rotation Actions */}
              <div className="options-card">
                <span className="option-label">Rotate All Pages</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    className="btn-secondary"
                    style={{ height: 40, fontSize: 13 }}
                    onClick={() => rotateAll(90)}
                    type="button"
                  >
                    <RotateCw size={15} />
                    Rotate All +90° (Clockwise)
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ height: 40, fontSize: 13 }}
                    onClick={() => rotateAll(-90)}
                    type="button"
                  >
                    <RotateCcw size={15} />
                    Rotate All -90° (Counter-Clockwise)
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ height: 40, fontSize: 13 }}
                    onClick={() => rotateAll(180)}
                    type="button"
                  >
                    Rotate All 180° (Flip)
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton onClick={handleSaveRotations} loading={loading}>
                Save Rotated PDF
              </ActionButton>
            </div>

            {/* Right Column: Per-Page Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Page Previews ({pageCount})
              </div>
              {loadingThumbs ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Generating page previews...</span>
                </div>
              ) : (
                <div className="thumbnails-grid">
                  {thumbnails.map((thumb, idx) => {
                    const angle = rotations[idx] || 0;
                    return (
                      <div key={idx} className="thumbnail-card">
                        <div className="thumbnail-badge">
                          {idx + 1}
                        </div>
                        <img
                          src={thumb}
                          alt={`Page ${idx + 1}`}
                          className="thumbnail-image"
                          style={{
                            transform: `rotate(${angle}deg)`,
                            transition: 'transform 0.2s ease',
                          }}
                        />
                        <div className="thumbnail-footer" style={{ justifyContent: 'center', gap: 8, marginTop: 8 }}>
                          <button
                            className="subpage-back-btn"
                            style={{ width: 28, height: 28 }}
                            onClick={() => rotateSingle(idx, -90)}
                            title="Rotate Left"
                            type="button"
                          >
                            <RotateCcw size={13} />
                          </button>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {angle}°
                          </span>
                          <button
                            className="subpage-back-btn"
                            style={{ width: 28, height: 28 }}
                            onClick={() => rotateSingle(idx, 90)}
                            title="Rotate Right"
                            type="button"
                          >
                            <RotateCw size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
