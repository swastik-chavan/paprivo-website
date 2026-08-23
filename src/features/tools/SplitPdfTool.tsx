import React, { useState, useEffect } from 'react';
import JSZip from 'jszip';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { splitPdf, renderPdfThumbnails, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface SplitPdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const SplitPdfTool: React.FC<SplitPdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [mode, setMode] = useState<'all' | 'ranges' | 'chunks'>('ranges');
  const [rangesStr, setRangesStr] = useState('1-2, 3');
  const [chunkSize, setChunkSize] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingThumbnails, setLoadingThumbnails] = useState(false);
  const [resultZip, setResultZip] = useState<{ blob: Blob; count: number; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    setLoadingThumbnails(true);

    try {
      const count = await getPdfPageCount(selected);
      setPageCount(count);
      if (count > 2) {
        setRangesStr(`1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}`);
      } else {
        setRangesStr('1, 2');
      }

      const thumbs = await renderPdfThumbnails(selected, 24);
      setThumbnails(thumbs);
    } catch (err) {
      console.error(err);
      setError('Could not load PDF pages.');
    } finally {
      setLoadingThumbnails(false);
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const splitResults = await splitPdf(file, mode, rangesStr, chunkSize);
      
      if (splitResults.length === 1) {
        const single = splitResults[0];
        const blob = new Blob([single.data], { type: 'application/pdf' });
        setResultZip({
          blob,
          count: 1,
          name: single.filename,
        });
      } else {
        const zip = new JSZip();
        splitResults.forEach((item) => {
          zip.file(item.filename, item.data);
        });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setResultZip({
          blob: zipBlob,
          count: splitResults.length,
          name: `${file.name.replace(/\.pdf$/i, '')}_split.zip`,
        });
      }
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to split PDF.');
    } finally {
      setLoading(false);
    }
  };

  if (resultZip) {
    const isSingle = resultZip.count === 1;
    return (
      <div>
        <SubpageHeader title="Split PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDF Split Successfully"
            filename={resultZip.name}
            fileSizeText={`${resultZip.count} ${resultZip.count === 1 ? 'file' : 'files generated'}`}
            onDownload={() => downloadFile(resultZip.blob, resultZip.name, isSingle ? 'application/pdf' : 'application/zip')}
            onOpenViewer={isSingle && onOpenViewer ? () => onOpenViewer(resultZip.blob) : undefined}
            onReset={() => {
              setResultZip(null);
              setFile(null);
              setThumbnails([]);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Split PDF" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to split"
            subtitle="Split into individual pages or custom ranges"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Options & Action */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {pageCount} total pages • {(file.size / 1024).toFixed(0)} KB
                  </div>
                </div>
                <button
                  className="btn-secondary"
                  style={{ width: 'auto', padding: '6px 14px', height: 36 }}
                  onClick={() => {
                    setFile(null);
                    setThumbnails([]);
                  }}
                  type="button"
                >
                  Change
                </button>
              </div>

              {/* Split Mode Selector */}
              <div className="options-card">
                <div className="option-row">
                  <span className="option-label">Split Mode</span>
                  <div className="segment-control">
                    <button
                      className={`segment-btn ${mode === 'ranges' ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setMode('ranges');
                      }}
                      type="button"
                    >
                      Ranges
                    </button>
                    <button
                      className={`segment-btn ${mode === 'all' ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setMode('all');
                      }}
                      type="button"
                    >
                      Every Page
                    </button>
                    <button
                      className={`segment-btn ${mode === 'chunks' ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setMode('chunks');
                      }}
                      type="button"
                    >
                      Fixed Sets
                    </button>
                  </div>
                </div>

                {mode === 'ranges' && (
                  <div>
                    <label className="option-desc" style={{ display: 'block', marginBottom: 6 }}>
                      Specify comma-separated page ranges (e.g. 1-3, 4-6, 8):
                    </label>
                    <input
                      className="custom-input"
                      value={rangesStr}
                      onChange={(e) => setRangesStr(e.target.value)}
                      placeholder="e.g. 1-2, 3-5"
                    />
                  </div>
                )}

                {mode === 'chunks' && (
                  <div>
                    <label className="option-desc" style={{ display: 'block', marginBottom: 6 }}>
                      Split every N pages into a new file:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={pageCount}
                      className="custom-input"
                      value={chunkSize}
                      onChange={(e) => setChunkSize(Math.max(1, parseInt(e.target.value) || 1))}
                    />
                  </div>
                )}
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton onClick={handleSplit} loading={loading}>
                Split PDF
              </ActionButton>
            </div>

            {/* Right Column: Visual Thumbnails Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Page Thumbnails ({pageCount})
              </div>
              {loadingThumbnails ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Loading pages...</span>
                </div>
              ) : (
                <div className="thumbnails-grid">
                  {thumbnails.map((thumb, idx) => (
                    <div key={idx} className="thumbnail-card">
                      <div className="thumbnail-badge">{idx + 1}</div>
                      <img src={thumb} alt={`Page ${idx + 1}`} className="thumbnail-image" />
                      <div className="thumbnail-footer">
                        <span className="thumbnail-page-num">Page {idx + 1}</span>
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
