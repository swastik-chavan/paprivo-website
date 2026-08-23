import React, { useState } from 'react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { textToPdf, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface TextToPdfToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

export const TextToPdfTool: React.FC<TextToPdfToolProps> = ({ onBack, onOpenViewer }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif' | 'mono'>('sans');
  const [fontSize, setFontSize] = useState<number>(12);
  const [lineSpacing, setLineSpacing] = useState<number>(1.4);
  const [pageNumbering, setPageNumbering] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!content.trim() && !title.trim()) {
      setError('Please enter some text content to create a PDF.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await textToPdf(title, content, {
        fontFamily,
        fontSize,
        lineSpacing,
        pageNumbering,
      });
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to generate PDF from text.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);
    const docName = title.trim() ? `${title.trim().replace(/\s+/g, '_').toLowerCase()}.pdf` : 'document.pdf';

    return (
      <div>
        <SubpageHeader title="Text to PDF" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDF Generated Successfully"
            filename={docName}
            fileSizeText={`${sizeKb} KB`}
            onDownload={() => downloadFile(resultData, docName)}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
              setTitle('');
              setContent('');
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Text to PDF" onBack={onBack} />
      <div className="tool-workspace">
        <div className="tool-workspace-split">
          {/* Left Column: Metadata & Typography Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="option-label" style={{ display: 'block', marginBottom: 6 }}>
                Document Title (Optional)
              </label>
              <input
                className="custom-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Meeting Notes, Assignment"
              />
            </div>

            {/* Typography Settings Card */}
            <div className="options-card">
              <div className="option-row">
                <span className="option-label">Font Family</span>
                <div className="segment-control">
                  {(['sans', 'serif', 'mono'] as const).map((f) => (
                    <button
                      key={f}
                      className={`segment-btn ${fontFamily === f ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setFontFamily(f);
                      }}
                      type="button"
                    >
                      {f === 'sans' ? 'Sans-Serif' : f === 'serif' ? 'Serif' : 'Mono'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-row">
                <span className="option-label">Font Size</span>
                <div className="segment-control">
                  {[
                    { label: 'Small', val: 10 },
                    { label: 'Medium', val: 12 },
                    { label: 'Large', val: 15 },
                  ].map((s) => (
                    <button
                      key={s.val}
                      className={`segment-btn ${fontSize === s.val ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setFontSize(s.val);
                      }}
                      type="button"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-row">
                <span className="option-label">Page Numbers</span>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={pageNumbering}
                    onChange={(e) => {
                      triggerHaptic();
                      setPageNumbering(e.target.checked);
                    }}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
                {error}
              </div>
            )}

            <ActionButton onClick={handleGenerate} loading={loading}>
              Generate PDF
            </ActionButton>
          </div>

          {/* Right Column: Large Text Editor Area */}
          <div>
            <label className="option-label" style={{ display: 'block', marginBottom: 6 }}>
              Text Content
            </label>
            <textarea
              className="custom-input"
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write your text here..."
              style={{ resize: 'vertical', minHeight: 280, lineHeight: 1.5, fontSize: 15 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
