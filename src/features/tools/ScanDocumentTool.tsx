import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Plus, Trash2, Check, Sparkles, Upload } from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { ActionButton } from '../../components/common/ActionButton';
import { ResultCard } from '../../components/common/ResultCard';
import { imagesToPdf, downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface ScanDocumentToolProps {
  onBack: () => void;
  onOpenViewer?: (file: File | Blob) => void;
}

interface ScannedPage {
  id: string;
  originalDataUrl: string;
  processedDataUrl: string;
  filter: 'bw' | 'grayscale' | 'color' | 'original';
}

export const ScanDocumentTool: React.FC<ScanDocumentToolProps> = ({ onBack, onOpenViewer }) => {
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activeFilter, setActiveFilter] = useState<'bw' | 'grayscale' | 'color' | 'original'>('bw');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [resultData, setResultData] = useState<Uint8Array | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const startCamera = async (facing: 'environment' | 'user' = facingMode) => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.warn('Camera access error or unsupported:', err);
      setCameraError('Camera access unavailable. You can upload photos directly to scan.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    startCamera('environment');
    return () => {
      stopCamera();
    };
  }, []);

  const switchCamera = () => {
    triggerHaptic();
    const newFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newFacing);
    startCamera(newFacing);
  };

  // Image Processing Filter implementation (runs purely on canvas)
  const applyFilterToCanvas = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    filter: 'bw' | 'grayscale' | 'color' | 'original'
  ) => {
    if (filter === 'original') return;

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;

      if (filter === 'bw') {
        // High contrast document thresholding
        const threshold = 145;
        const val = gray > threshold ? 255 : 0;
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
      } else if (filter === 'grayscale') {
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
      } else if (filter === 'color') {
        // Color boost & contrast
        const factor = 1.3;
        data[i] = Math.min(255, Math.max(0, factor * (r - 128) + 128));
        data[i + 1] = Math.min(255, Math.max(0, factor * (g - 128) + 128));
        data[i + 2] = Math.min(255, Math.max(0, factor * (b - 128) + 128));
      }
    }

    ctx.putImageData(imgData, 0, 0);
  };

  const processImage = (dataUrl: string, filter: 'bw' | 'grayscale' | 'color' | 'original'): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0);
        applyFilterToCanvas(ctx, img.width, img.height, filter);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.src = dataUrl;
    });
  };

  const capturePhoto = async () => {
    triggerHaptic();
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawData = canvas.toDataURL('image/jpeg', 0.95);
    const processed = await processImage(rawData, activeFilter);

    setPages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        originalDataUrl: rawData,
        processedDataUrl: processed,
        filter: activeFilter,
      },
    ]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    triggerHaptic();
    const files = Array.from(e.target.files);

    for (const file of files) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const rawData = event.target?.result as string;
        const processed = await processImage(rawData, activeFilter);
        setPages((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substring(2, 9),
            originalDataUrl: rawData,
            processedDataUrl: processed,
            filter: activeFilter,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePage = (id: string) => {
    triggerHaptic();
    setPages(pages.filter((p) => p.id !== id));
  };

  const changeFilterForPage = async (pageId: string, newFilter: 'bw' | 'grayscale' | 'color' | 'original') => {
    triggerHaptic();
    const target = pages.find((p) => p.id === pageId);
    if (!target) return;
    const newProcessed = await processImage(target.originalDataUrl, newFilter);
    setPages(
      pages.map((p) =>
        p.id === pageId
          ? {
              ...p,
              filter: newFilter,
              processedDataUrl: newProcessed,
            }
          : p
      )
    );
  };

  const handleGeneratePdf = async () => {
    if (pages.length === 0) return;
    setLoading(true);

    try {
      // Convert processed data URLs to image File objects
      const imageFiles: { file: File }[] = [];
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        const res = await fetch(p.processedDataUrl);
        const blob = await res.blob();
        const f = new File([blob], `scan_page_${i + 1}.jpg`, { type: 'image/jpeg' });
        imageFiles.push({ file: f });
      }

      const pdfBytes = await imagesToPdf(imageFiles, {
        pageSize: 'A4',
        orientation: 'auto',
        margins: 'none',
      });
      setResultData(pdfBytes);
      stopCamera();
    } catch (err) {
      console.error('Scan PDF error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (resultData) {
    const blob = new Blob([resultData], { type: 'application/pdf' });
    const sizeKb = (resultData.byteLength / 1024).toFixed(1);

    return (
      <div>
        <SubpageHeader title="Scan Document" onBack={onBack} />
        <div className="tool-workspace">
          <ResultCard
            title="Document Scanned Successfully"
            filename="scanned_document.pdf"
            fileSizeText={`${sizeKb} KB • ${pages.length} pages`}
            onDownload={() => downloadFile(resultData, 'scanned_document.pdf')}
            onOpenViewer={onOpenViewer ? () => onOpenViewer(blob) : undefined}
            onReset={() => {
              setResultData(null);
              setPages([]);
              startCamera('environment');
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SubpageHeader title="Scan Document" onBack={onBack} />
      <div className="tool-workspace">
        {/* Camera / Viewfinder Box */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '4 / 3',
            backgroundColor: '#000000',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {cameraActive ? (
            <video
              ref={videoRef}
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#FFFFFF', padding: 20 }}>
              <p style={{ fontSize: 14, opacity: 0.8 }}>{cameraError || 'Camera inactive'}</p>
            </div>
          )}

          {/* Viewfinder Target Overlay */}
          <div
            style={{
              position: 'absolute',
              top: 20,
              bottom: 20,
              left: 20,
              right: 20,
              border: '2px dashed rgba(255,255,255,0.4)',
              borderRadius: 8,
              pointerEvents: 'none',
            }}
          />

          {/* Camera Controls Overlay */}
          <div
            style={{
              position: 'absolute',
              bottom: 12,
              left: 0,
              right: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
            }}
          >
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: 'rgba(0,0,0,0.6)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Upload photo"
              type="button"
            >
              <Upload size={18} />
            </button>

            <button
              onClick={capturePhoto}
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                color: '#000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
              }}
              title="Capture page"
              type="button"
            >
              <Camera size={26} strokeWidth={2.2} />
            </button>

            <button
              onClick={switchCamera}
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: 'rgba(0,0,0,0.6)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Flip camera"
              type="button"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
        </div>

        {/* Filter Preset Selector */}
        <div className="options-card">
          <div className="option-row">
            <span className="option-label">Default Filter</span>
            <div className="segment-control">
              {(['bw', 'grayscale', 'color', 'original'] as const).map((flt) => (
                <button
                  key={flt}
                  className={`segment-btn ${activeFilter === flt ? 'active' : ''}`}
                  onClick={() => {
                    triggerHaptic();
                    setActiveFilter(flt);
                  }}
                  type="button"
                >
                  {flt === 'bw' ? 'B&W' : flt.charAt(0).toUpperCase() + flt.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scanned Pages Tray */}
        {pages.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="section-header" style={{ padding: '0 4px' }}>
              Scanned Pages ({pages.length})
            </div>

            <div className="thumbnails-grid">
              {pages.map((p, idx) => (
                <div key={p.id} className="thumbnail-card">
                  <div className="thumbnail-badge">{idx + 1}</div>
                  <img src={p.processedDataUrl} alt={`Scanned page ${idx + 1}`} className="thumbnail-image" />
                  <div className="thumbnail-footer" style={{ marginTop: 6, gap: 4 }}>
                    <select
                      value={p.filter}
                      onChange={(e) => changeFilterForPage(p.id, e.target.value as any)}
                      style={{
                        fontSize: 11,
                        borderRadius: 4,
                        padding: '2px 4px',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="bw">B&W</option>
                      <option value="grayscale">Gray</option>
                      <option value="color">Color</option>
                      <option value="original">Original</option>
                    </select>

                    <button
                      className="subpage-back-btn btn-danger"
                      style={{ width: 26, height: 26 }}
                      onClick={() => removePage(p.id)}
                      type="button"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <ActionButton onClick={handleGeneratePdf} loading={loading}>
              Create Scanned PDF ({pages.length} {pages.length === 1 ? 'Page' : 'Pages'})
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
};
