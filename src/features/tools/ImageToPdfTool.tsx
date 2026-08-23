import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Trash2, Plus } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { imagesToPdf, downloadFile } from '../../services/pdfService';
import { convertHeicToJpeg } from '../../services/heicService';
import { triggerHaptic } from '../../store/settingsStore';

export interface ImageToPdfToolProps {
  toolTitle: string;
  accept: string;
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export const ImageToPdfTool: React.FC<ImageToPdfToolProps> = ({
  toolTitle,
  accept,
  onBack,
  onOpenViewer,
}) => {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<string>('A4');
  const [orientation, setOrientation] = useState<'auto' | 'portrait' | 'landscape'>('auto');
  const [margins, setMargins] = useState<'none' | 'small' | 'large'>('small');
  const [loading, setLoading] = useState<boolean>(false);
  const [convertingHeic, setConvertingHeic] = useState<boolean>(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAdded = async (files: File[]) => {
    setError(null);
    if (files.length === 0) return;

    setConvertingHeic(true);
    const newItems: ImageItem[] = [];

    for (const file of files) {
      try {
        let processedFile = file;
        // Check if HEIC/HEIF
        if (
          file.name.toLowerCase().endsWith('.heic') ||
          file.name.toLowerCase().endsWith('.heif') ||
          file.type.includes('heic') ||
          file.type.includes('heif')
        ) {
          processedFile = await convertHeicToJpeg(file);
        }

        const previewUrl = URL.createObjectURL(processedFile);
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file: processedFile,
          previewUrl,
        });
      } catch (err) {
        console.error('File conversion error:', err);
        setError(`Failed to read "${file.name}".`);
      }
    }

    setItems((prev) => [...prev, ...newItems]);
    setConvertingHeic(false);
  };

  const moveItem = (index: number, direction: 'left' | 'right') => {
    triggerHaptic();
    const target = direction === 'left' ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setItems(next);
  };

  const removeItem = (id: string) => {
    triggerHaptic();
    const target = items.find((i) => i.id === id);
    if (target) {
      URL.revokeObjectURL(target.previewUrl);
    }
    setItems(items.filter((i) => i.id !== id));
  };

  const handleCreatePdf = async () => {
    if (items.length === 0) return;
    setLoading(true);
    setError(null);

    try {
      const data = await imagesToPdf(
        items.map((i) => ({ file: i.file })),
        {
          pageSize,
          orientation,
          margins,
        }
      );
      setResultData(data);
    } catch (err) {
      console.error(err);
      setError((err as Error).message || 'Failed to generate PDF from images.');
    } finally {
      setLoading(false);
    }
  };

  if (resultData) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title={toolTitle} onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="PDF Created Successfully"
            filename={`images_${items.length}_pages.pdf`}
            fileSizeText={`${sizeKb} KB • ${items.length} pages`}
            onDownload={() => downloadFile(resultData, 'converted_images.pdf')}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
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
      <SubpageHeader title={toolTitle} onBack={onBack} />
      <div className="tool-workspace">
        {items.length === 0 ? (
          <FilePicker
            onFilesSelected={handleFilesAdded}
            multiple={true}
            accept={accept}
            title={`Select ${toolTitle.replace(' to PDF', '')} images`}
            subtitle="Batch select images from device or camera roll"
          />
        ) : (
          <div className="tool-workspace-split">
            {/* Left Column: Settings & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  {items.length} {items.length === 1 ? 'Image' : 'Images'} Selected
                </span>
                <FilePicker
                  onFilesSelected={handleFilesAdded}
                  multiple={true}
                  accept={accept}
                  isCompact={true}
                  buttonLabel="Add More"
                />
              </div>

              {convertingHeic && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <div className="loading-spinner" style={{ width: 18, height: 18 }} />
                  <span>Decoding HEIC photos in browser...</span>
                </div>
              )}

              {/* Options Card */}
              <div className="options-card">
                <div className="option-row">
                  <span className="option-label">Page Size</span>
                  <div className="segment-control">
                    {[
                      { id: 'FIT_IMAGE', label: 'Fit' },
                      { id: 'A4', label: 'A4' },
                      { id: 'LETTER', label: 'Letter' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        className={`segment-btn ${pageSize === s.id ? 'active' : ''}`}
                        onClick={() => {
                          triggerHaptic();
                          setPageSize(s.id);
                        }}
                        type="button"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="option-row">
                  <span className="option-label">Orientation</span>
                  <div className="segment-control">
                    {(['auto', 'portrait', 'landscape'] as const).map((o) => (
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

                <div className="option-row">
                  <span className="option-label">Margins</span>
                  <div className="segment-control">
                    {(['none', 'small', 'large'] as const).map((m) => (
                      <button
                        key={m}
                        className={`segment-btn ${margins === m ? 'active' : ''}`}
                        onClick={() => {
                          triggerHaptic();
                          setMargins(m);
                        }}
                        type="button"
                      >
                        {m.charAt(0).toUpperCase() + m.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
                  {error}
                </div>
              )}

              <ActionButton onClick={handleCreatePdf} loading={loading}>
                Create PDF ({items.length} {items.length === 1 ? 'Page' : 'Pages'})
              </ActionButton>
            </div>

            {/* Right Column: Interactive Images Grid */}
            <div>
              <div className="section-header" style={{ padding: '0 0 12px 0' }}>
                Images Sequence ({items.length})
              </div>
              <div className="thumbnails-grid">
                {items.map((item, idx) => (
                  <div key={item.id} className="thumbnail-card">
                    <div className="thumbnail-badge">{idx + 1}</div>
                    <img src={item.previewUrl} alt={`Image ${idx + 1}`} className="thumbnail-image" />
                    <div className="thumbnail-footer" style={{ marginTop: 8, gap: 4 }}>
                      <button
                        className="subpage-back-btn"
                        style={{ width: 28, height: 28 }}
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, 'left')}
                        type="button"
                      >
                        <ArrowLeft size={13} />
                      </button>
                      <button
                        className="subpage-back-btn btn-danger"
                        style={{ width: 28, height: 28 }}
                        onClick={() => removeItem(item.id)}
                        type="button"
                      >
                        <Trash2 size={13} />
                      </button>
                      <button
                        className="subpage-back-btn"
                        style={{ width: 28, height: 28 }}
                        disabled={idx === items.length - 1}
                        onClick={() => moveItem(idx, 'right')}
                        type="button"
                      >
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
