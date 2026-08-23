import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { extractPages, renderPdfThumbnails, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface ExtractPagesToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const ExtractPagesTool: React.FC<ExtractPagesToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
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
      setSelectedPages(new Set([0])); // Select first page by default

      const thumbs = await renderPdfThumbnails(selected, 100);
      setThumbnails(thumbs);
    } catch (err) {
      console.error(err);
      setError('Could not load PDF pages.');
    } finally {
      setLoadingThumbs(false);
    }
  };

  const togglePage = (index: number) => {
    triggerHaptic();
    const next = new Set(selectedPages);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    setSelectedPages(next);
  };

  const selectAll = () => {
    triggerHaptic();
    setSelectedPages(new Set(Array.from({ length: pageCount }, (_, i) => i)));
  };

  const deselectAll = () => {
    triggerHaptic();
    setSelectedPages(new Set());
  };

  const selectOdd = () => {
    triggerHaptic();
    setSelectedPages(new Set(Array.from({ length: pageCount }, (_, i) => i).filter(i => i % 2 === 0)));
  };

  const selectEven = () => {
    triggerHaptic();
    setSelectedPages(new Set(Array.from({ length: pageCount }, (_, i) => i).filter(i => i % 2 === 1)));
  };

  const handleExtract = async () => {
    if (!file || selectedPages.size === 0) {
      setError('Please select at least one page to extract.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const sortedIndices = Array.from(selectedPages).sort((a, b) => a - b);
      const data = await extractPages(file, sortedIndices);
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to extract pages.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData && file) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title="Extract Pages" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="Pages Extracted Successfully"
            filename={`extracted_${selectedPages.size}_pages_${file.name}`}
            fileSizeText={`${sizeKb} KB • ${selectedPages.size} pages`}
            onDownload={() => downloadFile(resultData, `extracted_${file.name}`)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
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
      <SubpageHeader title="Extract Pages" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to extract pages"
            subtitle="Choose which pages you want to keep"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Controls & Filters */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {selectedPages.size} of {pageCount} pages selected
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

              {/* Quick Actions */}
              <div className="options-card">
                <span className="option-label">Selection Presets</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button className="btn-secondary" style={{ height: 36, fontSize: 13 }} onClick={selectAll} type="button">
                    Select All
                  </button>
                  <button className="btn-secondary" style={{ height: 36, fontSize: 13 }} onClick={deselectAll} type="button">
                    Deselect All
                  </button>
                  <button className="btn-secondary" style={{ height: 36, fontSize: 13 }} onClick={selectOdd} type="button">
                    Odd Pages
                  </button>
                  <button className="btn-secondary" style={{ height: 36, fontSize: 13 }} onClick={selectEven} type="button">
                    Even Pages
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton
                onClick={handleExtract}
                loading={loading}
                disabled={selectedPages.size === 0}
              >
                Extract {selectedPages.size} {selectedPages.size === 1 ? 'Page' : 'Pages'}
              </ActionButton>
            </div>

            {/* Right Column: Interactive Thumbnails Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Click to Select Pages ({selectedPages.size}/{pageCount})
              </div>
              {loadingThumbs ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Generating page previews...</span>
                </div>
              ) : (
                <div className="thumbnails-grid">
                  {thumbnails.map((thumb, idx) => {
                    const isSelected = selectedPages.has(idx);
                    return (
                      <div
                        key={idx}
                        className={`thumbnail-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => togglePage(idx)}
                      >
                        <div
                          className="thumbnail-badge"
                          style={{
                            backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-primary)',
                            color: isSelected ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          }}
                        >
                          {isSelected ? <Check size={14} strokeWidth={3} /> : idx + 1}
                        </div>
                        <img src={thumb} alt={`Page ${idx + 1}`} className="thumbnail-image" />
                        <div className="thumbnail-footer">
                          <span className="thumbnail-page-num">Page {idx + 1}</span>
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
