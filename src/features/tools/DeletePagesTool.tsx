import React, { useState } from 'react';
import { Trash2, Check } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { deletePages, renderPdfThumbnails, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface DeletePagesToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const DeletePagesTool: React.FC<DeletePagesToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [pagesToDelete, setPagesToDelete] = useState<Set<number>>(new Set());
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
      setPagesToDelete(new Set());

      const thumbs = await renderPdfThumbnails(selected, 100);
      setThumbnails(thumbs);
    } catch (err) {
      console.error(err);
      setError('Could not load PDF pages.');
    } finally {
      setLoadingThumbs(false);
    }
  };

  const toggleDeletePage = (index: number) => {
    triggerHaptic();
    const next = new Set(pagesToDelete);
    if (next.has(index)) {
      next.delete(index);
    } else {
      if (next.size + 1 >= pageCount) {
        setError('Cannot delete all pages in a document.');
        return;
      }
      setError(null);
      next.add(index);
    }
    setPagesToDelete(next);
  };

  const handleDelete = async () => {
    if (!file || pagesToDelete.size === 0) {
      setError('Please select at least one page to delete.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await deletePages(file, Array.from(pagesToDelete));
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to delete pages.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData && file) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);
    const remainingCount = pageCount - pagesToDelete.size;

    return (
      <div>
        <SubpageHeader title="Delete Pages" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="Pages Deleted Successfully"
            filename={`modified_${file.name}`}
            fileSizeText={`${sizeKb} KB • ${remainingCount} pages remaining`}
            onDownload={() => downloadFile(resultData, `modified_${file.name}`)}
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

  const remaining = pageCount - pagesToDelete.size;

  return (
    <div>
      <SubpageHeader title="Delete Pages" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to delete pages"
            subtitle="Tap pages to remove them from document"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Summary & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {pagesToDelete.size} selected for removal • {remaining} remaining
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
                <span className="option-label">Deletion Status</span>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Click on any page thumbnail on the right to mark it for deletion. Red-highlighted pages will be removed.
                </div>
                {pagesToDelete.size > 0 && (
                  <button
                    className="btn-secondary"
                    style={{ height: 36, fontSize: 13 }}
                    onClick={() => {
                      triggerHaptic();
                      setPagesToDelete(new Set());
                    }}
                    type="button"
                  >
                    Clear All Marked
                  </button>
                )}
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton
                onClick={handleDelete}
                loading={loading}
                disabled={pagesToDelete.size === 0}
                variant={pagesToDelete.size > 0 ? 'danger' : 'primary'}
              >
                Delete {pagesToDelete.size} {pagesToDelete.size === 1 ? 'Page' : 'Pages'}
              </ActionButton>
            </div>

            {/* Right Column: Interactive Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Pages to Remove ({pagesToDelete.size}/{pageCount})
              </div>
              {loadingThumbs ? (
                <div className="loading-container">
                  <div className="loading-spinner" />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Generating page previews...</span>
                </div>
              ) : (
                <div className="thumbnails-grid">
                  {thumbnails.map((thumb, idx) => {
                    const isDeleted = pagesToDelete.has(idx);
                    return (
                      <div
                        key={idx}
                        className={`thumbnail-card ${isDeleted ? 'deleted' : ''}`}
                        onClick={() => toggleDeletePage(idx)}
                      >
                        <div
                          className="thumbnail-badge"
                          style={{
                            backgroundColor: isDeleted ? 'var(--accent-red)' : 'var(--bg-primary)',
                            color: isDeleted ? '#FFFFFF' : 'var(--text-secondary)',
                          }}
                        >
                          {isDeleted ? <Trash2 size={13} strokeWidth={2.5} /> : idx + 1}
                        </div>
                        <img src={thumb} alt={`Page ${idx + 1}`} className="thumbnail-image" />
                        <div className="thumbnail-footer">
                          <span className="thumbnail-page-num" style={{ color: isDeleted ? 'var(--accent-red)' : undefined }}>
                            {isDeleted ? 'Delete' : `Page ${idx + 1}`}
                          </span>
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
