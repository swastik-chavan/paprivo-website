import { PDFDocument, rgb, degrees, StandardFonts, PageSizes } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
}

// Page Size Definitions (in points: 1 inch = 72 points)
export const PAGE_SIZES: Record<string, [number, number]> = {
  A4: PageSizes.A4, // [595.28, 841.89]
  LETTER: PageSizes.Letter, // [612, 792]
  LEGAL: PageSizes.Legal, // [612, 1008]
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
  SQUARE: [600, 600],
};

/**
 * Utility to download ArrayBuffer/Blob as a file
 */
export function downloadFile(data: Uint8Array | Blob, filename: string, mimeType = 'application/pdf'): void {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Read a File as ArrayBuffer
 */
export async function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return await file.arrayBuffer();
}

/**
 * Get total page count of a PDF
 */
export async function getPdfPageCount(source: File | ArrayBuffer): Promise<number> {
  const buffer = source instanceof File ? await source.arrayBuffer() : source;
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return pdfDoc.getPageCount();
}

/**
 * Render PDF page thumbnails as data URLs using PDF.js
 */
export async function renderPdfThumbnails(
  source: File | ArrayBuffer,
  maxPages = 100,
  scale = 0.5
): Promise<string[]> {
  const buffer = source instanceof File ? await source.arrayBuffer() : source;
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const numPages = Math.min(pdf.numPages, maxPages);
  const thumbnails: string[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) continue;
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    thumbnails.push(canvas.toDataURL('image/jpeg', 0.8));
  }

  return thumbnails;
}

/**
 * 1. Merge multiple PDFs into one
 */
export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  if (files.length === 0) throw new Error('Please select at least one PDF file.');
  
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  return await mergedPdf.save();
}

/**
 * 2. Split PDF
 */
export async function splitPdf(
  file: File,
  mode: 'all' | 'ranges' | 'chunks',
  rangesStr = '',
  chunkSize = 1
): Promise<{ filename: string; data: Uint8Array }[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const totalPages = pdfDoc.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '');
  const results: { filename: string; data: Uint8Array }[] = [];

  if (mode === 'all') {
    for (let i = 0; i < totalPages; i++) {
      const newPdf = await PDFDocument.create();
      const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
      newPdf.addPage(copiedPage);
      const data = await newPdf.save();
      results.push({
        filename: `${baseName}_page_${i + 1}.pdf`,
        data,
      });
    }
  } else if (mode === 'chunks') {
    const size = Math.max(1, chunkSize);
    let chunkIndex = 1;
    for (let i = 0; i < totalPages; i += size) {
      const pageIndices = [];
      for (let j = i; j < Math.min(i + size, totalPages); j++) {
        pageIndices.push(j);
      }
      const newPdf = await PDFDocument.create();
      const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
      copiedPages.forEach((p) => newPdf.addPage(p));
      const data = await newPdf.save();
      results.push({
        filename: `${baseName}_part_${chunkIndex}.pdf`,
        data,
      });
      chunkIndex++;
    }
  } else if (mode === 'ranges') {
    const ranges = rangesStr.split(',').map((r) => r.trim()).filter(Boolean);
    let rangeIndex = 1;

    for (const range of ranges) {
      const pageIndices: number[] = [];
      if (range.includes('-')) {
        const [startStr, endStr] = range.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const min = Math.max(1, Math.min(start, end));
          const max = Math.min(totalPages, Math.max(start, end));
          for (let p = min; p <= max; p++) {
            pageIndices.push(p - 1);
          }
        }
      } else {
        const pageNum = parseInt(range, 10);
        if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
          pageIndices.push(pageNum - 1);
        }
      }

      if (pageIndices.length > 0) {
        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
        copiedPages.forEach((p) => newPdf.addPage(p));
        const data = await newPdf.save();
        results.push({
          filename: `${baseName}_range_${rangeIndex}.pdf`,
          data,
        });
        rangeIndex++;
      }
    }
  }

  if (results.length === 0) {
    throw new Error('No valid pages to split. Please check page numbers or ranges.');
  }

  return results;
}

/**
 * 3. Compress PDF (Client-side optimization & downsampling)
 */
export async function compressPdf(
  file: File,
  level: 'low' | 'medium' | 'high' = 'medium'
): Promise<{ data: Uint8Array; originalSize: number; newSize: number; savedPercent: number }> {
  const originalSize = file.size;
  const arrayBuffer = await file.arrayBuffer();

  if (level === 'low') {
    // Fast compression: recreate document, optimize object streams
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
    copiedPages.forEach((p) => newPdf.addPage(p));
    const data = await newPdf.save({ useObjectStreams: true });
    const newSize = data.byteLength;
    const savedPercent = Math.max(0, Math.round(((originalSize - newSize) / originalSize) * 100));
    return { data, originalSize, newSize, savedPercent };
  }

  // Medium / High: Render pages via PDF.js to compressed JPEG images and rebuild PDF
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  const newPdf = await PDFDocument.create();
  const quality = level === 'high' ? 0.45 : 0.72;
  const scale = level === 'high' ? 1.0 : 1.5;

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64Data = dataUrl.split(',')[1];
    const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));

    const embeddedImage = await newPdf.embedJpg(imageBytes);
    const origViewport = page.getViewport({ scale: 1.0 });
    const newPdfPage = newPdf.addPage([origViewport.width, origViewport.height]);

    newPdfPage.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height,
    });
  }

  const data = await newPdf.save({ useObjectStreams: true });
  const newSize = data.byteLength;
  const savedPercent = Math.max(0, Math.round(((originalSize - newSize) / originalSize) * 100));

  return { data, originalSize, newSize, savedPercent };
}

/**
 * 4. Extract selected pages
 */
export async function extractPages(file: File, pageIndices: number[]): Promise<Uint8Array> {
  if (pageIndices.length === 0) throw new Error('Please select at least one page to extract.');
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
  copiedPages.forEach((p) => newPdf.addPage(p));
  return await newPdf.save();
}

/**
 * 5. Delete selected pages
 */
export async function deletePages(file: File, pageIndicesToRemove: number[]): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const totalPages = pdfDoc.getPageCount();
  const removeSet = new Set(pageIndicesToRemove);
  const keepIndices: number[] = [];

  for (let i = 0; i < totalPages; i++) {
    if (!removeSet.has(i)) {
      keepIndices.push(i);
    }
  }

  if (keepIndices.length === 0) {
    throw new Error('Cannot delete all pages in a document.');
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(pdfDoc, keepIndices);
  copiedPages.forEach((p) => newPdf.addPage(p));
  return await newPdf.save();
}

/**
 * 6. Reorder & rotate pages
 */
export async function reorderPages(
  file: File,
  newOrderIndices: number[],
  rotations: { [index: number]: number } = {}
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const newPdf = await PDFDocument.create();

  for (let i = 0; i < newOrderIndices.length; i++) {
    const originalIndex = newOrderIndices[i];
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [originalIndex]);
    const addedRotation = rotations[originalIndex] || 0;
    if (addedRotation !== 0) {
      const currentRotation = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRotation + addedRotation) % 360));
    }
    newPdf.addPage(copiedPage);
  }

  return await newPdf.save();
}

/**
 * 7. Rotate PDF pages
 */
export async function rotatePages(
  file: File,
  rotations: { [pageIndex: number]: number }
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  pages.forEach((page, index) => {
    const rot = rotations[index] || 0;
    if (rot !== 0) {
      const currentAngle = page.getRotation().angle;
      page.setRotation(degrees((currentAngle + rot) % 360));
    }
  });

  return await pdfDoc.save();
}

/**
 * 8. PDF to Images
 */
export async function pdfToImages(
  file: File,
  format: 'png' | 'jpeg' | 'webp' = 'png',
  scale = 2.0,
  pageIndices?: number[]
): Promise<{ filename: string; blob: Blob; url: string; pageNum: number }[]> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const baseName = file.name.replace(/\.pdf$/i, '');
  const pagesToRender = pageIndices && pageIndices.length > 0 
    ? pageIndices.map(p => p + 1) 
    : Array.from({ length: totalPages }, (_, i) => i + 1);

  const results: { filename: string; blob: Blob; url: string; pageNum: number }[] = [];
  const mimeType = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg';

  for (const pageNum of pagesToRender) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Canvas export failed'));
      }, mimeType, 0.95);
    });

    const url = URL.createObjectURL(blob);
    results.push({
      filename: `${baseName}_page_${pageNum}.${ext}`,
      blob,
      url,
      pageNum,
    });
  }

  return results;
}

/**
 * 9. Images to PDF (Support JPG, PNG, WEBP, HEIC conversions)
 */
export async function imagesToPdf(
  images: { file: File; orientation?: 'auto' | 'portrait' | 'landscape' }[],
  options: {
    pageSize?: string;
    orientation?: 'auto' | 'portrait' | 'landscape';
    margins?: 'none' | 'small' | 'large';
    quality?: number;
  } = {}
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const marginPt = options.margins === 'large' ? 40 : options.margins === 'small' ? 20 : 0;
  const defaultPageSize = options.pageSize && PAGE_SIZES[options.pageSize] ? PAGE_SIZES[options.pageSize] : PAGE_SIZES.A4;

  for (const item of images) {
    const arrayBuffer = await item.file.arrayBuffer();
    const isPng = item.file.type === 'image/png' || item.file.name.toLowerCase().endsWith('.png');
    
    let embeddedImage;
    if (isPng) {
      embeddedImage = await pdfDoc.embedPng(arrayBuffer);
    } else {
      embeddedImage = await pdfDoc.embedJpg(arrayBuffer);
    }

    const { width: imgW, height: imgH } = embeddedImage;

    let pageWidth: number;
    let pageHeight: number;

    if (options.pageSize === 'FIT_IMAGE' || !options.pageSize) {
      pageWidth = imgW + marginPt * 2;
      pageHeight = imgH + marginPt * 2;
    } else {
      const [baseW, baseH] = defaultPageSize;
      const isLandscape = 
        options.orientation === 'landscape' || 
        (options.orientation === 'auto' && imgW > imgH);
      pageWidth = isLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
      pageHeight = isLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH);
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    const maxDrawW = pageWidth - marginPt * 2;
    const maxDrawH = pageHeight - marginPt * 2;

    const scaleFactor = Math.min(maxDrawW / imgW, maxDrawH / imgH, 1.0);
    const drawW = imgW * scaleFactor;
    const drawH = imgH * scaleFactor;
    const posX = marginPt + (maxDrawW - drawW) / 2;
    const posY = marginPt + (maxDrawH - drawH) / 2;

    page.drawImage(embeddedImage, {
      x: posX,
      y: posY,
      width: drawW,
      height: drawH,
    });
  }

  return await pdfDoc.save();
}

/**
 * 10. Text to PDF
 */
export async function textToPdf(
  title: string,
  content: string,
  options: {
    fontSize?: number;
    lineSpacing?: number;
    fontFamily?: string;
    margins?: number;
    pageNumbering?: boolean;
    pageSize?: string;
  } = {}
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(
    options.fontFamily === 'serif' ? StandardFonts.TimesRoman :
    options.fontFamily === 'mono' ? StandardFonts.Courier :
    StandardFonts.Helvetica
  );
  const boldFont = await pdfDoc.embedFont(
    options.fontFamily === 'serif' ? StandardFonts.TimesRomanBold :
    options.fontFamily === 'mono' ? StandardFonts.CourierBold :
    StandardFonts.HelveticaBold
  );

  const [pageW, pageH] = options.pageSize && PAGE_SIZES[options.pageSize] ? PAGE_SIZES[options.pageSize] : PAGE_SIZES.A4;
  const margin = options.margins ?? 50;
  const fontSize = options.fontSize ?? 12;
  const lineSpacing = options.lineSpacing ?? 1.4;
  const lineHeight = fontSize * lineSpacing;
  const maxContentW = pageW - margin * 2;

  let currentPage = pdfDoc.addPage([pageW, pageH]);
  let currentY = pageH - margin;

  // Render Title
  if (title.trim()) {
    const titleSize = fontSize * 1.6;
    currentPage.drawText(title, {
      x: margin,
      y: currentY - titleSize,
      size: titleSize,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
    currentY -= titleSize + 20;
  }

  // Helper to split text into lines that fit page width
  const paragraphs = content.split('\n');

  for (const para of paragraphs) {
    if (para.trim() === '') {
      currentY -= lineHeight;
      continue;
    }

    const words = para.split(' ');
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = font.widthOfTextAtSize(testLine, fontSize);

      if (width < maxContentW) {
        currentLine = testLine;
      } else {
        if (currentY - lineHeight < margin + 30) {
          currentPage = pdfDoc.addPage([pageW, pageH]);
          currentY = pageH - margin;
        }

        currentPage.drawText(currentLine, {
          x: margin,
          y: currentY - fontSize,
          size: fontSize,
          font: font,
          color: rgb(0.1, 0.1, 0.1),
        });

        currentY -= lineHeight;
        currentLine = word;
      }
    }

    if (currentLine) {
      if (currentY - lineHeight < margin + 30) {
        currentPage = pdfDoc.addPage([pageW, pageH]);
        currentY = pageH - margin;
      }

      currentPage.drawText(currentLine, {
        x: margin,
        y: currentY - fontSize,
        size: fontSize,
        font: font,
        color: rgb(0.1, 0.1, 0.1),
      });

      currentY -= lineHeight + 4;
    }
  }

  // Page numbers
  if (options.pageNumbering !== false) {
    const totalPages = pdfDoc.getPageCount();
    const pages = pdfDoc.getPages();
    pages.forEach((p, idx) => {
      const pageText = `Page ${idx + 1} of ${totalPages}`;
      const textW = font.widthOfTextAtSize(pageText, 9);
      p.drawText(pageText, {
        x: (pageW - textW) / 2,
        y: margin / 2,
        size: 9,
        font: font,
        color: rgb(0.5, 0.5, 0.5),
      });
    });
  }

  return await pdfDoc.save();
}

/**
 * 11. Create Blank PDF with customizable paper styles
 */
export async function createBlankPdf(options: {
  pageCount?: number;
  pageSize?: string;
  orientation?: 'portrait' | 'landscape';
  pattern?: 'blank' | 'lined' | 'grid' | 'dotgrid' | 'dark' | 'sepia';
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const count = Math.max(1, Math.min(100, options.pageCount ?? 1));
  const [baseW, baseH] = options.pageSize && PAGE_SIZES[options.pageSize] ? PAGE_SIZES[options.pageSize] : PAGE_SIZES.A4;
  const isLandscape = options.orientation === 'landscape';
  const width = isLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
  const height = isLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH);
  const pattern = options.pattern ?? 'blank';

  for (let i = 0; i < count; i++) {
    const page = pdfDoc.addPage([width, height]);

    if (pattern === 'dark') {
      page.drawRectangle({
        x: 0,
        y: 0,
        width,
        height,
        color: rgb(0.1, 0.1, 0.12),
      });
    } else if (pattern === 'sepia') {
      page.drawRectangle({
        x: 0,
        y: 0,
        width,
        height,
        color: rgb(0.98, 0.96, 0.92),
      });
    }

    if (pattern === 'lined') {
      const margin = 40;
      const lineGap = 24;
      const lineColor = rgb(0.85, 0.88, 0.92);
      for (let y = margin + 40; y < height - margin; y += lineGap) {
        page.drawLine({
          start: { x: margin, y },
          end: { x: width - margin, y },
          thickness: 0.75,
          color: lineColor,
        });
      }
    } else if (pattern === 'grid') {
      const margin = 30;
      const gridGap = 15;
      const gridColor = rgb(0.9, 0.9, 0.93);
      for (let x = margin; x <= width - margin; x += gridGap) {
        page.drawLine({
          start: { x, y: margin },
          end: { x, y: height - margin },
          thickness: 0.5,
          color: gridColor,
        });
      }
      for (let y = margin; y <= height - margin; y += gridGap) {
        page.drawLine({
          start: { x: margin, y },
          end: { x: width - margin, y },
          thickness: 0.5,
          color: gridColor,
        });
      }
    } else if (pattern === 'dotgrid') {
      const margin = 30;
      const dotGap = 15;
      const dotColor = rgb(0.75, 0.75, 0.8);
      for (let x = margin; x <= width - margin; x += dotGap) {
        for (let y = margin; y <= height - margin; y += dotGap) {
          page.drawCircle({
            x,
            y,
            size: 0.75,
            color: dotColor,
          });
        }
      }
    }
  }

  return await pdfDoc.save();
}
