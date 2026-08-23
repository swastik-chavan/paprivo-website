import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Printer,
  Download,
  LayoutGrid,
  FileText,
} from 'lucide-react';
import { SubpageHeader } from '../../components/common/SubpageHeader';
import { FilePicker } from '../../components/common/FilePicker';
import { downloadFile } from '../../services/pdfService';
import { triggerHaptic } from '../../store/settingsStore';

interface PdfViewerToolProps {
  onBack: () => void;
  initialFile?: File | Blob | null;
}

export const PdfViewerTool: React.FC<PdfViewerToolProps> = ({ onBack, initialFile }) => {
  const [file, setFile] = useState<File | Blob | null>(initialFile || null);
  const [fileName, setFileName] = useState<string>(
    initialFile instanceof File ? initialFile.name : 'document.pdf'
  );
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.0);
  const [showThumbnails, setShowThumbnails] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewerContainerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  useEffect(() => {
    if (initialFile) {
      loadPdf(initialFile);
    }
  }, [initialFile]);

  const loadPdf = async (fileOrBlob: File | Blob) => {
    setLoading(true);
    setError(null);
    try {
      const buffer = await fileOrBlob.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
      const doc = await loadingTask.promise;
      setPdfDoc(doc);
      setNumPages(doc.numPages);
      setCurrentPage(1);
      setFile(fileOrBlob);
      if (fileOrBlob instanceof File) {
        setFileName(fileOrBlob.name);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to open PDF document. The file may be password protected or corrupted.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      loadPdf(files[0]);
    }
  };

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let isCancelled = false;

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const page = await pdfDoc.getPage(currentPage);
        if (isCancelled) return;

        const viewport = page.getViewport({ scale: zoom * (window.devicePixelRatio || 1) });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${viewport.width / (window.devicePixelRatio || 1)}px`;
        canvas.style.height = `${viewport.height / (window.devicePixelRatio || 1)}px`;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;
        await task.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Render error:', err);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [pdfDoc, currentPage, zoom]);

  const changePage = (offset: number) => {
    triggerHaptic();
    const newPage = Math.max(1, Math.min(numPages, currentPage + offset));
    setCurrentPage(newPage);
  };

  const zoomIn = () => {
    triggerHaptic();
    setZoom((z) => Math.min(3.0, z + 0.25));
  };

  const zoomOut = () => {
    triggerHaptic();
    setZoom((z) => Math.max(0.5, z - 0.25));
  };

  const resetZoom = () => {
    triggerHaptic();
    setZoom(1.0);
  };

  const toggleFullscreen = () => {
    triggerHaptic();
    if (!viewerContainerRef.current) return;
    if (!document.fullscreenElement) {
      viewerContainerRef.current.requestFullscreen().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(console.error);
      setIsFullscreen(false);
    }
  };

  const handlePrint = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
        URL.revokeObjectURL(url);
      }, 1000);
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <SubpageHeader
        title="PDF Viewer"
        onBack={onBack}
        rightAction={
          file ? (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="subpage-back-btn"
                onClick={handlePrint}
                title="Print PDF"
                type="button"
              >
                <Printer size={18} />
              </button>
              <button
                className="subpage-back-btn"
                onClick={() => downloadFile(file, fileName)}
                title="Download PDF"
                type="button"
              >
                <Download size={18} />
              </button>
            </div>
          ) : undefined
        }
      />

      <div className="tool-workspace" style={{ flex: 1, padding: '12px 16px' }} ref={viewerContainerRef}>
        {!file ? (
          <FilePicker
            onFilesSelected={handleFileSelect}
            multiple={false}
            accept="application/pdf"
            title="Open a PDF to view"
            subtitle="Fast, responsive in-browser PDF reader"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
            {/* Viewer Control Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              {/* Page Navigator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="subpage-back-btn"
                  style={{ width: 32, height: 32 }}
                  disabled={currentPage <= 1}
                  onClick={() => changePage(-1)}
                  type="button"
                >
                  <ChevronLeft size={18} />
                </button>
                <span style={{ fontSize: 13, fontWeight: 700, minWidth: 60, textAlign: 'center' }}>
                  {currentPage} / {numPages}
                </span>
                <button
                  className="subpage-back-btn"
                  style={{ width: 32, height: 32 }}
                  disabled={currentPage >= numPages}
                  onClick={() => changePage(1)}
                  type="button"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Zoom Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="subpage-back-btn"
                  style={{ width: 32, height: 32 }}
                  onClick={zoomOut}
                  title="Zoom Out"
                  type="button"
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    padding: '4px 8px',
                    borderRadius: 6,
                    backgroundColor: 'var(--bg-primary)',
                  }}
                  onClick={resetZoom}
                  type="button"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  className="subpage-back-btn"
                  style={{ width: 32, height: 32 }}
                  onClick={zoomIn}
                  title="Zoom In"
                  type="button"
                >
                  <ZoomIn size={16} />
                </button>
              </div>

              {/* Extras */}
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={`subpage-back-btn ${showThumbnails ? 'active' : ''}`}
                  style={{ width: 32, height: 32 }}
                  onClick={() => {
                    triggerHaptic();
                    setShowThumbnails(!showThumbnails);
                  }}
                  title="Toggle Thumbnails"
                  type="button"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  className="subpage-back-btn"
                  style={{ width: 32, height: 32 }}
                  onClick={toggleFullscreen}
                  title="Fullscreen"
                  type="button"
                >
                  {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
              </div>
            </div>

            {/* Main Canvas Viewport & Sidebar */}
            <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 480, overflow: 'hidden' }}>
              {/* Optional Thumbnail Sidebar */}
              {showThumbnails && numPages > 0 && (
                <div
                  style={{
                    width: 110,
                    overflowY: 'auto',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                    padding: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        triggerHaptic();
                        setCurrentPage(p);
                      }}
                      style={{
                        padding: '8px 4px',
                        borderRadius: 6,
                        backgroundColor: currentPage === p ? 'var(--accent-primary)' : 'var(--bg-primary)',
                        color: currentPage === p ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        fontSize: 12,
                        fontWeight: 700,
                        textAlign: 'center',
                      }}
                      type="button"
                    >
                      Page {p}
                    </button>
                  ))}
                </div>
              )}

              {/* PDF Page Canvas */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'auto',
                  padding: 16,
                  position: 'relative',
                }}
              >
                {loading && (
                  <div className="loading-container" style={{ position: 'absolute' }}>
                    <div className="loading-spinner" />
                  </div>
                )}
                <canvas
                  ref={canvasRef}
                  style={{
                    maxWidth: '100%',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                    borderRadius: 4,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
                {error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
