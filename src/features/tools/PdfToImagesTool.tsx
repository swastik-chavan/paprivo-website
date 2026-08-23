import React, { useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { pdfToImages, getPdfPageCount, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface PdfToImagesToolProps {
  onBack: () => void;
}

export const PdfToImagesTool: React.FC<PdfToImagesToolProps> = ({ onBack }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
  const [scale, setScale] = useState<number>(2.0);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<{ filename: string; blob: Blob; url: string; pageNum: number }[]>([]);
  const [resultZip, setResultZip] = useState<{ blob: Blob; name: string } | null>(null);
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

  const handleConvert = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const results = await pdfToImages(file, format, scale);
      setImages(results);

      if (results.length > 1) {
        const zip = new JSZip();
        results.forEach((img) => {
          zip.file(img.filename, img.blob);
        });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setResultZip({
          blob: zipBlob,
          name: `${file.name.replace(/\.pdf$/i, '')}_images.zip`,
        });
      }
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to convert PDF pages to images.');
    } finally {
      setLoading(false);
    }
  };

  if (images.length > 0 && file) {
    return (
      <div>
        <SubpageHeader title="PDF to Images" onBack={onBack} />
        <div className="tool-workspace">
          {images.length === 1 ? (
            <ResultCard
              title="Image Generated Successfully"
              filename={images[0].filename}
              fileSizeText={`${(images[0].blob.size / 1024).toFixed(0)} KB`}
              onDownload={() => downloadFile(images[0].blob, images[0].filename, images[0].blob.type)}
              onReset={() => {
                setImages([]);
                setResultZip(null);
                setFile(null);
              }}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="result-card">
                <h3 className="result-title">{images.length} Images Exported</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  All pages successfully converted to {format.toUpperCase()}
                </p>
                {resultZip && (
                  <ActionButton
                    onClick={() => downloadFile(resultZip.blob, resultZip.name, 'application/zip')}
                    icon={<Download size={18} />}
                  >
                    Download All as ZIP
                  </ActionButton>
                )}
              </div>

              <div className="section-header" style={{ padding: '0 4px' }}>Generated Images</div>
              <div className="thumbnails-grid">
                {images.map((img) => (
                  <div key={img.pageNum} className="thumbnail-card">
                    <img src={img.url} alt={`Page ${img.pageNum}`} className="thumbnail-image" />
                    <div className="thumbnail-footer" style={{ marginTop: 8 }}>
                      <span className="thumbnail-page-num">p. {img.pageNum}</span>
                      <button
                        className="subpage-back-btn"
                        style={{ width: 28, height: 28 }}
                        onClick={() => downloadFile(img.blob, img.filename, img.blob.type)}
                        title="Download image"
                        type="button"
                      >
                        <Download size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                className="btn-secondary"
                onClick={() => {
                  setImages([]);
                  setResultZip(null);
                  setFile(null);
                }}
                type="button"
              >
                Convert Another PDF
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="PDF to Images" onBack={onBack} />
      <div className="tool-workspace">
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Select a PDF to convert"
            subtitle="Extract pages into PNG, JPEG, or WEBP images"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{file.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {pageCount > 0 ? `${pageCount} pages • ` : ''}{(file.size / 1024).toFixed(0)} KB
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
                <span className="option-label">Image Format</span>
                <div className="segment-control">
                  {(['png', 'jpeg', 'webp'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      className={`segment-btn ${format === fmt ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setFormat(fmt);
                      }}
                      type="button"
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-row">
                <div>
                  <div className="option-label">Image Quality / Scale</div>
                  <div className="option-desc">Higher resolution produces sharper images</div>
                </div>
                <div className="segment-control">
                  {[
                    { label: '1x', val: 1.0 },
                    { label: '2x', val: 2.0 },
                    { label: '3x', val: 3.0 },
                  ].map((item) => (
                    <button
                      key={item.label}
                      className={`segment-btn ${scale === item.val ? 'active' : ''}`}
                      onClick={() => {
                        triggerHaptic();
                        setScale(item.val);
                      }}
                      type="button"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500 }}>
                {error}
              </div>
            )}

            <ActionButton onClick={handleConvert} loading={loading}>
              Convert to Images
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
};
