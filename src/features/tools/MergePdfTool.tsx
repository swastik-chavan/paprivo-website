import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, FileText, CheckCircle2 } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { mergePdfs, downloadFile, getPdfPageCount } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface MergePdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

interface PdfItem {
  id: string;
  file: File;
  pageCount: number;
}

export const MergePdfTool: React.FC<MergePdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAdded = async (files: File[]) => {
    setError(null);
    const pdfFiles = files.filter(f => f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf');
    if (pdfFiles.length === 0) {
      setError('Please select valid PDF files.');
      return;
    }

    const newItems: PdfItem[] = [];
    for (const file of pdfFiles) {
      try {
        const count = await getPdfPageCount(file);
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          pageCount: count,
        });
      } catch (err) {
        console.error('Error reading PDF:', err);
      }
    }

    setItems(prev => [...prev, ...newItems]);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    triggerHaptic();
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    setItems(newItems);
  };

  const removeItem = (id: string) => {
    triggerHaptic();
    setItems(items.filter(item => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const mergedBytes = await mergePdfs(items.map(item => item.file));
      setResultData(mergedBytes);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to merge PDFs.');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = items.reduce((acc, curr) => acc + curr.pageCount, 0);

  if (resultData) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);
    const sizeMb = (resultData.byteLength / (1024 * 1024)).toFixed(2);
    const sizeText = resultData.byteLength > 1024 * 1024 ? `${sizeMb} MB` : `${sizeKb} KB`;

    return (
      <div>
        <SubpageHeader title="Merge PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDFs Merged Successfully"
            filename={`merged_${items.length}_files.pdf`}
            fileSizeText={`${sizeText} • ${totalPages} pages`}
            onDownload={() => downloadFile(resultData, 'merged_document.pdf')}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
              setItems([]);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Merge PDF" onBack={onBack} />
      <div className="tool-workspace">
        {items.length === 0 ? (
          <FilePicker
            onFilesSelected={handleFilesAdded}
            multiple={true}
            accept="application/pdf"
            title="Select PDF files to merge"
            subtitle="Choose 2 or more PDF files from your device"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Pane: Files List and Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  {items.length} Files Selected
                </span>
                <FilePicker
                  onFilesSelected={handleFilesAdded}
                  multiple={true}
                  accept="application/pdf"
                  isCompact={true}
                  buttonLabel="Add More"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px 14px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-md)',
                      gap: 12,
                    }}
                  >
                    <div style={{ color: 'var(--text-primary)' }}>
                      <FileText size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.file.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} • {(item.file.size / 1024).toFixed(0)} KB
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        className="subpage-back-btn"
                        style={{ width: 30, height: 30 }}
                        disabled={index === 0}
                        onClick={() => moveItem(index, 'up')}
                        type="button"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        className="subpage-back-btn"
                        style={{ width: 30, height: 30 }}
                        disabled={index === items.length - 1}
                        onClick={() => moveItem(index, 'down')}
                        type="button"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        className="subpage-back-btn btn-danger"
                        style={{ width: 30, height: 30 }}
                        onClick={() => removeItem(item.id)}
                        type="button"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton
                onClick={handleMerge}
                loading={loading}
                disabled={items.length < 2}
              >
                Merge {items.length} PDFs ({totalPages} Pages)
              </ActionButton>
            </div>

            {/* Right Pane: Summary & Info */}
            <div className="options-card" style={{ padding: 24, gap: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                Merge Summary
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="option-row">
                  <span className="option-desc">Total Documents:</span>
                  <strong style={{ fontSize: 14 }}>{items.length}</strong>
                </div>
                <div className="option-row">
                  <span className="option-desc">Combined Pages:</span>
                  <strong style={{ fontSize: 14 }}>{totalPages}</strong>
                </div>
                <div className="option-row">
                  <span className="option-desc">Output Quality:</span>
                  <strong style={{ fontSize: 14 }}>100% Original Vector & Text</strong>
                </div>
                <div className="option-row">
                  <span className="option-desc">Client-Side Guarantee:</span>
                  <span style={{ fontSize: 12, color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={14} /> 100% Private
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
