import { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, downloadBlob, downloadText, formatBytes, stripExtension } from '../../utils/fileHelpers';
import {
  ImageToPdfTool,
  PdfMergeTool,
  PdfRotateTool,
  PdfSplitTool
} from '../PdfTools';
import {
  OfficeToPdfEngine,
  PdfCompareEngine,
  PdfLayoutEngine,
  PdfSignPadEngine
} from './PdfProcessors';
import { PdfSecurityEngine } from './PdfSecurityEngine';
import { PdfViewerStudio } from './PdfViewerStudio';
import { PdfWatermarkCleanerStudio } from './MissingProStudios';

// PDF STUDIO: Watermark, Page Numbers, Header/Footer, Date, Bates, Sign/Annotate, Redact
function PdfStudioEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [stampText, setStampText] = useState(
    tool.id === 'pdf-add-date'
      ? new Date().toISOString().slice(0, 10)
      : tool.id === 'pdf-bates'
        ? 'DOC-'
        : tool.id === 'pdf-sign'
          ? 'Signed Electronically — Project X'
          : tool.id === 'pdf-watermark'
            ? 'CONFIDENTIAL'
            : ''
  );
  const [headerText, setHeaderText] = useState(tool.id === 'pdf-header-footer' ? 'Project X Confidential Report' : '');
  const [addNumbers, setAddNumbers] = useState(tool.id === 'pdf-page-numbers' || tool.id === 'pdf-bates' || tool.id === 'pdf-header-footer');
  const [redactBox, setRedactBox] = useState(tool.id === 'pdf-redact');
  const [redactCoords, setRedactCoords] = useState({ x: 50, y: 650, w: 260, h: 32 });
  const [opacity, setOpacity] = useState(tool.id === 'pdf-watermark' ? 0.22 : 0.9);
  const [busy, setBusy] = useState(false);
  const [pagePreview, setPagePreview] = useState<{ dataUrl: string; w: number; h: number; total: number } | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile(staged);
  }, [consumeStagedFile]);

  // Render Page 1 preview when PDF is loaded
  useEffect(() => {
    if (!file) { setPagePreview(null); return; }
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const page = await pdf.getPage(1);
        const vp = page.getViewport({ scale: 1 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp }).promise;
        if (!cancelled) {
          setPagePreview({ dataUrl: canvas.toDataURL('image/png'), w: vp.width, h: vp.height, total: pdf.numPages });
        }
      } catch {
        if (!cancelled) setPagePreview(null);
      }
    })();
    return () => { cancelled = true; };
  }, [file]);

  // Draw live overlay preview on top of Page 1
  useEffect(() => {
    const c = previewCanvasRef.current;
    if (!c || !pagePreview) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      c.width = pagePreview.w;
      c.height = pagePreview.h;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      if (stampText.trim()) {
        ctx.save();
        ctx.globalAlpha = opacity;
        if (tool.id === 'pdf-watermark') {
          ctx.translate(c.width * 0.5, c.height * 0.5);
          ctx.rotate((-35 * Math.PI) / 180);
          ctx.fillStyle = '#737a8c';
          ctx.font = 'bold 46px Helvetica, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(stampText, 0, 0);
        } else if (tool.id === 'pdf-bates') {
          ctx.fillStyle = '#1f1f29';
          ctx.font = 'bold 10px Helvetica, Arial, sans-serif';
          ctx.fillText(`${stampText}000001`, c.width - 135, c.height - 20);
        } else {
          ctx.fillStyle = '#1a388c';
          ctx.font = 'bold 11px Helvetica, Arial, sans-serif';
          ctx.fillText(stampText, 42, c.height - 42);
        }
        ctx.restore();
      }
      if (headerText.trim()) {
        ctx.fillStyle = '#596173';
        ctx.font = '9px Helvetica, Arial, sans-serif';
        ctx.fillText(headerText, 42, 26);
      }
      if (addNumbers) {
        ctx.fillStyle = '#596173';
        ctx.font = '10px Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`1 / ${pagePreview.total}`, c.width / 2, c.height - 18);
      }
      if (redactBox) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(redactCoords.x, c.height - redactCoords.y - redactCoords.h, redactCoords.w, redactCoords.h);
      }
    };
    img.src = pagePreview.dataUrl;
    return () => { cancelled = true; };
  }, [pagePreview, stampText, headerText, addNumbers, redactBox, redactCoords, opacity, tool.id]);

  const process = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        if (stampText.trim()) {
          if (tool.id === 'pdf-watermark') {
            page.drawText(stampText, {
              x: width * 0.2,
              y: height * 0.45,
              size: 46,
              font,
              color: rgb(0.45, 0.48, 0.55),
              opacity,
              rotate: degrees(35)
            });
          } else if (tool.id === 'pdf-bates') {
            const code = `${stampText}${String(i + 1).padStart(6, '0')}`;
            page.drawText(code, { x: width - 135, y: 20, size: 10, font, color: rgb(0.12, 0.12, 0.16) });
          } else {
            page.drawText(stampText, { x: 42, y: 42, size: 11, font, color: rgb(0.1, 0.22, 0.55), opacity });
          }
        }
        if (headerText.trim()) {
          page.drawText(headerText, { x: 42, y: height - 26, size: 9, font, color: rgb(0.35, 0.38, 0.45) });
        }
        if (addNumbers) {
          const lbl = `${i + 1} / ${total}`;
          page.drawText(lbl, { x: width / 2 - 14, y: 18, size: 10, font, color: rgb(0.35, 0.38, 0.45) });
        }
        if (redactBox) {
          page.drawRectangle({
            x: redactCoords.x,
            y: redactCoords.y,
            width: redactCoords.w,
            height: redactCoords.h,
            color: rgb(0, 0, 0)
          });
        }
      });

      const out = await doc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-${tool.id}.pdf`);
      showToast(`Processed ${total} PDF page(s)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop a PDF for ${tool.name}`} onFiles={(l) => l[0] && setFile(l[0])} />
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">{tool.id === 'pdf-bates' ? 'Bates Prefix' : tool.id === 'pdf-sign' ? 'Signature / Annotation Text' : 'Stamp / Watermark / Date Text'}</label>
          <input className="sxi-input" value={stampText} onChange={(e) => setStampText(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Header Text (optional)</label>
          <input className="sxi-input" value={headerText} onChange={(e) => setHeaderText(e.target.value)} />
        </div>
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label"><span>Opacity</span><span>{Math.round(opacity * 100)}%</span></label>
          <input type="range" className="sxi-range" min={0.05} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        </div>
        <div className="toolbar-row" style={{ alignItems: 'flex-end' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
            <input type="checkbox" checked={addNumbers} onChange={(e) => setAddNumbers(e.target.checked)} /> Page Numbers
          </label>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
            <input type="checkbox" checked={redactBox} onChange={(e) => setRedactBox(e.target.checked)} /> Black Redaction Mask
          </label>
        </div>
      </div>
      {redactBox && (
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Redact X / Y (pt)</label><div className="toolbar-row"><input type="number" className="sxi-input mono" value={redactCoords.x} onChange={(e) => setRedactCoords({ ...redactCoords, x: Number(e.target.value) })} /><input type="number" className="sxi-input mono" value={redactCoords.y} onChange={(e) => setRedactCoords({ ...redactCoords, y: Number(e.target.value) })} /></div></div>
          <div className="field-group"><label className="field-label">Width (pt)</label><input type="number" className="sxi-input mono" value={redactCoords.w} onChange={(e) => setRedactCoords({ ...redactCoords, w: Number(e.target.value) })} /></div>
          <div className="field-group"><label className="field-label">Height (pt)</label><input type="number" className="sxi-input mono" value={redactCoords.h} onChange={(e) => setRedactCoords({ ...redactCoords, h: Number(e.target.value) })} /></div>
        </div>
      )}
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={process}>
          <Download size={14} /> {busy ? 'Processing…' : `Apply & Download PDF`}
        </button>
      </div>
      {pagePreview && (
        <div className="panel-box" style={{ textAlign: 'center' }}>
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>
            <span>Live Page 1 Preview ({pagePreview.total} page{pagePreview.total === 1 ? '' : 's'})</span>
            <span>{Math.round(pagePreview.w)}×{Math.round(pagePreview.h)} pt</span>
          </div>
          <canvas ref={previewCanvasRef} style={{ maxWidth: '100%', maxHeight: 460, border: '1px solid var(--border)', background: '#fff' }} />
        </div>
      )}
    </div>
  );
}

// PDF RENDER: PDF -> PNG/JPG/WebP, Viewer, Flatten, Compress
function PdfRenderEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const defaultMime =
    tool.id === 'pdf-to-jpg' ? 'image/jpeg' : tool.id === 'pdf-to-webp' ? 'image/webp' : 'image/png';
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>(defaultMime);
  const [scale, setScale] = useState(tool.id === 'pdf-compress' ? 1.15 : 1.6);
  const [quality, setQuality] = useState(tool.id === 'pdf-compress' ? 0.65 : 0.9);
  const [pages, setPages] = useState<{ page: number; dataUrl: string; w: number; h: number }[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile(staged);
  }, [consumeStagedFile]);

  const renderAll = async () => {
    if (!file) return;
    setBusy(true);
    setPages([]);
    try {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const out: { page: number; dataUrl: string; w: number; h: number }[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp }).promise;
        out.push({ page: i, dataUrl: canvas.toDataURL(format, quality), w: canvas.width, h: canvas.height });
      }
      setPages(out);
      showToast(`Rendered ${out.length} page(s)`);
    } finally {
      setBusy(false);
    }
  };

  const rebuildFlatPdf = async () => {
    if (!pages.length || !file) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const p of pages) {
        let embedDataUrl = p.dataUrl;
        let usePng = format === 'image/png';
        // pdf-lib supports PNG and JPEG only; transcode WebP to JPEG cleanly
        if (format === 'image/webp') {
          const im = await new Promise<HTMLImageElement>((res, rej) => {
            const el = new Image();
            el.onload = () => res(el);
            el.onerror = rej;
            el.src = p.dataUrl;
          });
          const c = document.createElement('canvas');
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          const cctx = c.getContext('2d')!;
          cctx.fillStyle = '#ffffff';
          cctx.fillRect(0, 0, c.width, c.height);
          cctx.drawImage(im, 0, 0);
          embedDataUrl = c.toDataURL('image/jpeg', quality);
          usePng = false;
        }
        const bytes = await fetch(embedDataUrl).then((r) => r.arrayBuffer());
        const img = usePng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const out = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-${tool.id}.pdf`);
      showToast('Exported flattened/compressed PDF');
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (!pages.length || !file) return;
    const zip = new JSZip();
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    const base = stripExtension(file.name);
    pages.forEach((p) => zip.file(`${base}-p${String(p.page).padStart(3, '0')}.${ext}`, p.dataUrl.split(',')[1], { base64: true }));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}-${ext}.zip`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop a PDF for ${tool.name}`} onFiles={(l) => l[0] && setFile(l[0])} />
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Render Format</label>
          <select className="sxi-select" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label"><span>Scale</span><span>{scale.toFixed(2)}×</span></label>
          <input type="range" className="sxi-range" min={0.7} max={3} step={0.1} value={scale} onChange={(e) => setScale(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label"><span>Quality</span><span>{Math.round(quality * 100)}%</span></label>
          <input type="range" className="sxi-range" min={0.3} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={renderAll}>
          {busy ? 'Rendering…' : 'Render PDF Pages'}
        </button>
        {pages.length > 0 && (
          <>
            <button type="button" className="btn btn-secondary" onClick={downloadZip}><Download size={14} /> Download Images ZIP</button>
            {(tool.id === 'pdf-compress' || tool.id === 'pdf-flatten') && format !== 'image/webp' && (
              <button type="button" className="btn btn-accent" onClick={rebuildFlatPdf}><Download size={14} /> Save Flattened/Compressed PDF</button>
            )}
          </>
        )}
      </div>
      {pages.length > 0 && (
        <div className="panel-grid-3">
          {pages.map((p) => (
            <div key={p.page} className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <img src={p.dataUrl} alt={`Page ${p.page}`} style={{ width: '100%', border: '1px solid var(--border)' }} />
              <div className="toolbar-between">
                <span className="mono" style={{ fontSize: '0.72rem' }}>Page {p.page} ({p.w}×{p.h})</span>
                <a href={p.dataUrl} download={`page-${p.page}.${format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'}`} className="btn btn-ghost btn-sm">Save</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// PDF FROM TEXT / MARKDOWN / HTML
function PdfFromTextEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [title, setTitle] = useState('Project X Document');
  const [content, setContent] = useState(
    'This PDF was generated 100% locally inside your browser using pdf-lib.\n\nNo files or text ever leave your device.\nPaste plain text, Markdown, or HTML content here to create a clean multi-page PDF document.'
  );
  const [fontSize, setFontSize] = useState(11);

  const exportPdf = async () => {
    const plain = content.replace(/<[^>]+>/g, '').replace(/[#*`_]/g, '');
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const pageW = 595.28;
    const pageH = 841.89;
    const margin = 48;
    const maxW = pageW - margin * 2;
    const lineH = fontSize * 1.45;

    let page = pdf.addPage([pageW, pageH]);
    let y = pageH - margin;
    if (title.trim()) {
      page.drawText(title.trim(), { x: margin, y, size: 17, font: bold, color: rgb(0.08, 0.09, 0.12) });
      y -= 28;
    }

    const paragraphs = plain.split('\n');
    for (const para of paragraphs) {
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, fontSize) > maxW && line) {
          if (y < margin + lineH) {
            page = pdf.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.15, 0.16, 0.2) });
          y -= lineH;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        if (y < margin + lineH) {
          page = pdf.addPage([pageW, pageH]);
          y = pageH - margin;
        }
        page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.15, 0.16, 0.2) });
        y -= lineH;
      } else {
        y -= lineH * 0.6;
      }
    }

    const bytes = await pdf.save();
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), `${tool.id}-output.pdf`);
    showToast(`Generated ${pdf.getPageCount()}-page PDF`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Document Title</label><input className="sxi-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="field-group"><label className="field-label"><span>Font Size</span><span>{fontSize}pt</span></label><input type="range" className="sxi-range" min={9} max={18} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} /></div>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 260 }} value={content} onChange={(e) => setContent(e.target.value)} />
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" onClick={exportPdf}><Download size={14} /> Generate Vector PDF</button>
      </div>
    </div>
  );
}

// PDF INSPECTOR, TEXT EXTRACTOR, WORD COUNTER, METADATA STRIPPER, RESIZE/CROP
function PdfInspectEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<Record<string, string>>({});
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [extracted, setExtracted] = useState('');
  const [busy, setBusy] = useState(false);

  const inspect = async (f: File) => {
    setFile(f);
    setBusy(true);
    setExtracted('');
    try {
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const pages = doc.getPages();
      const first = pages[0]?.getSize();
      setEditTitle(doc.getTitle() || '');
      setEditAuthor(doc.getAuthor() || '');
      setEditSubject(doc.getSubject() || '');
      setMeta({
        Filename: f.name,
        Size: formatBytes(f.size),
        Pages: String(doc.getPageCount()),
        Dimensions: first ? `${Math.round(first.width)} × ${Math.round(first.height)} pt` : '—',
        Title: doc.getTitle() || '—',
        Author: doc.getAuthor() || '—',
        Creator: doc.getCreator() || '—',
        Producer: doc.getProducer() || '—',
        Encrypted: doc.isEncrypted ? 'Yes' : 'No'
      });

      const pdfjs = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const pdf = await pdfjs.getDocument({ data: buf.slice(0) }).promise;
      const chunks: string[] = [];
      for (let i = 1; i <= Math.min(pdf.numPages, 30); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const line = content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
        chunks.push(`--- Page ${i} ---\n${line}`);
      }
      setExtracted(chunks.join('\n\n'));
    } catch {
      setMeta({ Filename: f.name, Size: formatBytes(f.size), Status: 'Protected or non-standard PDF structure' });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) void inspect(staged);
  }, [consumeStagedFile]);

  const saveEditedMetadata = async () => {
    if (!file) return;
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    doc.setTitle(editTitle);
    doc.setAuthor(editAuthor);
    doc.setSubject(editSubject);
    const out = await doc.save();
    downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-metadata.pdf`);
    showToast('Saved updated PDF metadata');
  };

  const stripMetadata = async () => {
    if (!file) return;
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    doc.setTitle('');
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    doc.setProducer('');
    doc.setCreator('');
    const out = await doc.save();
    downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-clean.pdf`);
    showToast('Stripped PDF metadata & exported clean copy');
  };

  const exportSemanticHtml = () => {
    if (!extracted) return;
    const sections = extracted
      .split(/\n\n(?=--- Page )/)
      .map((blk) => `<section><p>${blk.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</p></section>`)
      .join('\n');
    downloadText(`<!doctype html><html><head><meta charset="utf-8"><title>${file?.name || 'Document'}</title></head><body><article>\n${sections}\n</article></body></html>`, `${stripExtension(file?.name || 'doc')}.html`, 'text/html');
    showToast('Exported semantic HTML');
  };

  const wordCount = extracted.trim() ? extracted.trim().split(/\s+/).length : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop a PDF for ${tool.name}`} onFiles={(l) => l[0] && void inspect(l[0])} />
      {busy && <div className="mono" style={{ fontSize: '0.78rem' }}>Analyzing PDF structure locally…</div>}
      {Object.keys(meta).length > 0 && (
        <>
          <div className="stat-strip">
            {Object.entries(meta).map(([k, v]) => (
              <div key={k} className="stat-cell">
                <div className="stat-cell-label">{k}</div>
                <div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{v}</div>
              </div>
            ))}
            <div className="stat-cell">
              <div className="stat-cell-label">Extracted Words</div>
              <div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{wordCount.toLocaleString()}</div>
            </div>
          </div>
          {tool.id === 'pdf-inspector' && (
            <div className="panel-grid-3">
              <div className="field-group"><label className="field-label">Edit Title</label><input className="sxi-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /></div>
              <div className="field-group"><label className="field-label">Edit Author</label><input className="sxi-input" value={editAuthor} onChange={(e) => setEditAuthor(e.target.value)} /></div>
              <div className="field-group"><label className="field-label">Edit Subject</label><input className="sxi-input" value={editSubject} onChange={(e) => setEditSubject(e.target.value)} /></div>
            </div>
          )}
          <div className="toolbar-row">
            {tool.id === 'pdf-inspector' && (
              <button type="button" className="btn btn-primary btn-sm" onClick={saveEditedMetadata}><Download size={13} /> Save Updated Metadata PDF</button>
            )}
            <button type="button" className={tool.id === 'pdf-inspector' ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'} onClick={stripMetadata}><Download size={13} /> Strip Metadata &amp; Save Clean PDF</button>
            {extracted && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await copyToClipboard(extracted); showToast('Copied PDF text'); }}><Copy size={13} /> Copy Text</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadText(extracted, `${stripExtension(file?.name || 'doc')}.txt`)}><Download size={13} /> Export .TXT</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={exportSemanticHtml}><Download size={13} /> Export .HTML</button>
              </>
            )}
          </div>
          {extracted && <textarea className="sxi-textarea" style={{ minHeight: 240 }} readOnly value={extracted} />}
        </>
      )}
    </div>
  );
}

export function PdfEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (id === 'pdf-viewer' || id === 'pdf-presentation') {
    return <PdfViewerStudio />;
  }
  if (id === 'pdf-watermark-remover') {
    return <PdfWatermarkCleanerStudio />;
  }
  if (id === 'pdf-protect' || id === 'pdf-unlock' || id === 'pdf-change-password' || id === 'pdf-restrict') {
    return <PdfSecurityEngine tool={tool} />;
  }
  if (id === 'pdf-sign' || id === 'pdf-annotate' || id === 'pdf-editor') {
    return <PdfSignPadEngine />;
  }
  if (id === 'pdf-compare') {
    return <PdfCompareEngine />;
  }
  if (id === 'docx-to-pdf' || id === 'xlsx-to-pdf' || id === 'pptx-to-pdf') {
    return <OfficeToPdfEngine tool={tool} />;
  }
  if (
    id === 'pdf-n-up' || id === 'pdf-booklet' || id === 'pdf-crop' || id === 'pdf-resize' ||
    id === 'pdf-margins' || id === 'pdf-interleave' || id === 'pdf-reverse' ||
    id === 'pdf-duplicate' || id === 'pdf-extract-odd-even'
  ) {
    return <PdfLayoutEngine tool={tool} />;
  }

  switch (tool.engine) {
    case 'pdf-merge':
      return <PdfMergeTool />;
    case 'pdf-split':
      return <PdfSplitTool />;
    case 'pdf-organize':
      return <PdfRotateTool />;
    case 'pdf-from-images':
      return <ImageToPdfTool />;
    case 'pdf-studio':
      return <PdfStudioEngine tool={tool} />;
    case 'pdf-render':
      return <PdfRenderEngine tool={tool} />;
    case 'pdf-from-text':
      return <PdfFromTextEngine tool={tool} />;
    default:
      return <PdfInspectEngine tool={tool} />;
  }
}

export { ArrowDown, ArrowUp, FileText, Trash2 };
