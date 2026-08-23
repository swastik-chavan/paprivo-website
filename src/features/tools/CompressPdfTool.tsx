import React, { useState } from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { compressPdf, downloadFile, getPdfPageCount } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

interface CompressPdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const CompressPdfTool: React.FC<CompressPdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [level, setLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ data: Uint8Array; originalSize: number; newSize: number; savedPercent: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    try {
      const count = await getPdfPageCount(selected);
      setPageCount(count);
    } catch {
      // Ignore count error
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const res = await compressPdf(file, level);
      setResult(res);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Compression failed. Please try a different compression mode.');
    } finally {
      setLoading(false);
    }
  };

  if (result && file) {
    const blob = new Blob([result.data], { type: 'application/pdf' });
    const origKb = (result.originalSize / 1024).toFixed(1);
    const newKb = (result.newSize / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title="Compress PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDF Compressed Successfully"
            filename={`compressed_${file.name}`}
            fileSizeText={`${origKb} KB → ${newKb} KB`}
            savedPercent={result.savedPercent}
            onDownload={() => downloadFile(result.data, `compressed_${file.name}`)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResult(null);
              setFile(null);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Compress PDF" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to compress"
            subtitle="Reduce file size while preserving readability"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Preset Selection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Original size: {(file.size / 1024).toFixed(0)} KB {pageCount > 0 ? `• ${pageCount} pages` : ''}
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
                <div className="option-row">
                  <span className="option-label">Compression Level</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    {
                      id: 'low',
                      title: 'Basic (Lossless)',
                      desc: 'Optimizes stream structures and removes unreferenced metadata.',
                    },
                    {
                      id: 'medium',
                      title: 'Balanced (Recommended)',
                      desc: 'High quality image compression with 40-70% size reduction.',
                    },
                    {
                      id: 'high',
                      title: 'Maximum (Smallest Size)',
                      desc: 'Maximum file compression for sharing or web uploads.',
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        triggerHaptic();
                        setLevel(item.id as 'low' | 'medium' | 'high');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '14px 16px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: level === item.id ? 'var(--bg-primary)' : 'transparent',
                        border: level === item.id ? '2px solid var(--accent-primary)' : '1px solid transparent',
                        cursor: 'pointer',
                        boxShadow: level === item.id ? 'var(--shadow-subtle)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                  {error}
                </div>
              )}

              <ActionButton onClick={handleCompress} loading={loading}>
                Compress PDF
              </ActionButton>
            </div>

            {/* Right Column: Compression Information */}
            <div className="options-card" style={{ padding: 24, gap: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                Compression Details
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="option-row">
                  <span className="option-desc">Original File Size:</span>
                  <strong style={{ fontSize: 14 }}>{(file.size / 1024).toFixed(1)} KB</strong>
                </div>
                <div className="option-row">
                  <span className="option-desc">Total Document Pages:</span>
                  <strong style={{ fontSize: 14 }}>{pageCount}</strong>
                </div>
                <div className="option-row">
                  <span className="option-desc">Estimated Compression:</span>
                  <strong style={{ fontSize: 14, color: 'var(--accent-green)' }}>
                    {level === 'low' ? '10% - 25%' : level === 'medium' ? '40% - 70%' : '70% - 90%'}
                  </strong>
                </div>
                <div className="option-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                  <span className="option-desc">Privacy:</span>
                  <span style={{ fontSize: 12, color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <ShieldCheck size={16} /> 100% Client-Side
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
