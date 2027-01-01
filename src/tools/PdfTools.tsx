import { useEffect, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, Download, FileText, Trash2 } from 'lucide-react';
import { FileDrop } from '../components/FileDrop';
import { useApp } from '../context/AppContext';
import { downloadBlob, formatBytes, readFileAsDataURL, stripExtension } from '../utils/fileHelpers';

// 1. MERGE PDF
export function PdfMergeTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFiles([staged]);
  }, [consumeStagedFile]);

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const merge = async () => {
    if (files.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'projectx-merged.pdf');
      showToast(`Merged ${files.length} PDFs (${merged.getPageCount()} pages)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        multiple
        label="Drop PDF files here or click to add"
        sublabel="Supports multiple PDFs · Reorder before merging"
        onFiles={(added) => setFiles((prev) => [...prev, ...added])}
      />
      {error && <div className="sxi-alert is-error">{error}</div>}
      {files.length > 0 && (
        <>
          <div className="file-list">
            {files.map((f, i) => (
              <div key={`${f.name}-${i}`} className="file-row">
                <div className="file-row-info">
                  <FileText size={14} style={{ color: 'var(--accent-blue-ink)', flexShrink: 0 }} />
                  <span className="file-row-name">{f.name}</span>
                  <span className="file-row-meta">{formatBytes(f.size)}</span>
                </div>
                <div className="toolbar-row">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0}>
                    <ArrowUp size={12} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === files.length - 1}>
                    <ArrowDown size={12} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy || files.length < 2} onClick={merge}>
              <Download size={14} /> {busy ? 'Merging…' : `Merge ${files.length} PDFs`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setFiles([])}>
              Clear All
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. SPLIT & EXTRACT PDF
export function PdfSplitTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeText, setRangeText] = useState('1-1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadPdf = async (f: File) => {
    setError('');
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      const count = doc.getPageCount();
      setFile(f);
      setPageCount(count);
      setRangeText(count > 1 ? `1-${Math.ceil(count / 2)}` : '1');
    } catch {
      setError('Could not read PDF file (it may be encrypted or corrupted).');
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) void loadPdf(staged);
  }, [consumeStagedFile]);

  const parsePages = (spec: string, max: number): number[] => {
    const set = new Set<number>();
    spec
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((part) => {
        if (part.includes('-')) {
          const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
          if (!Number.isNaN(a) && !Number.isNaN(b)) {
            const start = Math.max(1, Math.min(a, b));
            const end = Math.min(max, Math.max(a, b));
            for (let p = start; p <= end; p++) set.add(p - 1);
          }
        } else {
          const n = parseInt(part, 10);
          if (!Number.isNaN(n) && n >= 1 && n <= max) set.add(n - 1);
        }
      });
    return Array.from(set).sort((a, b) => a - b);
  };

  const extractRange = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const indices = parsePages(rangeText, pageCount);
      if (!indices.length) {
        setError(`Enter valid page numbers between 1 and ${pageCount}.`);
        setBusy(false);
        return;
      }
      const src = await PDFDocument.load(await file.arrayBuffer());
      const dst = await PDFDocument.create();
      const pages = await dst.copyPages(src, indices);
      pages.forEach((p) => dst.addPage(p));
      const out = await dst.save();
      downloadBlob(
        new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        `${stripExtension(file.name)}-extracted.pdf`
      );
      showToast(`Extracted ${indices.length} page(s)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Split failed.');
    } finally {
      setBusy(false);
    }
  };

  const burstAll = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const zip = new JSZip();
      const base = stripExtension(file.name);
      for (let i = 0; i < src.getPageCount(); i++) {
        const single = await PDFDocument.create();
        const [page] = await single.copyPages(src, [i]);
        single.addPage(page);
        const bytes = await single.save();
        zip.file(`${base}-page-${String(i + 1).padStart(3, '0')}.pdf`, bytes);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, `${base}-pages.zip`);
      showToast(`Burst ${src.getPageCount()} pages into ZIP`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Burst failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        label={file ? `${file.name} (${pageCount} pages)` : 'Drop a PDF file to split or extract pages'}
        sublabel="Extract ranges like 1-3, 5, 8-10 or burst every page to ZIP"
        onFiles={(list) => list[0] && void loadPdf(list[0])}
      />
      {error && <div className="sxi-alert is-error">{error}</div>}
      {file && (
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="field-group">
            <label className="field-label">
              <span>Pages to extract (1 – {pageCount})</span>
              <span>e.g. 1-3, 5, 7-9</span>
            </label>
            <input className="sxi-input mono" value={rangeText} onChange={(e) => setRangeText(e.target.value)} />
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={extractRange}>
              <Download size={14} /> {busy ? 'Processing…' : 'Extract Selected Pages'}
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={burstAll}>
              Burst All {pageCount} Pages to ZIP
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 3. ROTATE & REORDER PDF
interface PageItem {
  index: number;
  rotation: number;
}

export function PdfRotateTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [totalOriginal, setTotalOriginal] = useState(0);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [removeRangeText, setRemoveRangeText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadPdf = async (f: File) => {
    setError('');
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      const indices = doc.getPageIndices();
      setFile(f);
      setTotalOriginal(indices.length);
      setPages(indices.map((index) => ({ index, rotation: 0 })));
      setRemoveRangeText('');
    } catch {
      setError('Could not read PDF file (it may be encrypted or corrupted).');
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) void loadPdf(staged);
  }, [consumeStagedFile]);

  const rotateAll = (delta: number) =>
    setPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + delta + 360) % 360 })));

  const rotateOne = (pos: number) =>
    setPages((prev) => prev.map((p, i) => (i === pos ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));

  const move = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= pages.length) return;
    const next = [...pages];
    [next[pos], next[target]] = [next[target], next[pos]];
    setPages(next);
  };

  const applyRemoveRange = () => {
    if (!removeRangeText.trim()) return;
    const toRemove = new Set<number>();
    removeRangeText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((part) => {
        if (part.includes('-')) {
          const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
          if (!Number.isNaN(a) && !Number.isNaN(b)) {
            const start = Math.max(1, Math.min(a, b));
            const end = Math.min(totalOriginal, Math.max(a, b));
            for (let p = start; p <= end; p++) toRemove.add(p - 1);
          }
        } else {
          const n = parseInt(part, 10);
          if (!Number.isNaN(n) && n >= 1 && n <= totalOriginal) toRemove.add(n - 1);
        }
      });
    if (!toRemove.size) {
      setError(`Enter valid page numbers between 1 and ${totalOriginal} (e.g. 2-4, 7).`);
      return;
    }
    setError('');
    const next = pages.filter((p) => !toRemove.has(p.index));
    const dropped = pages.length - next.length;
    setPages(next);
    setRemoveRangeText('');
    showToast(dropped > 0 ? `Removed ${dropped} page(s)` : 'No matching active pages to remove');
  };

  const resetPages = () => {
    setPages(Array.from({ length: totalOriginal }, (_, index) => ({ index, rotation: 0 })));
    setError('');
    showToast('Restored all original pages');
  };

  const exportPdf = async () => {
    if (!file || !pages.length) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const dst = await PDFDocument.create();
      const copied = await dst.copyPages(
        src,
        pages.map((p) => p.index)
      );
      copied.forEach((page, i) => {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + pages[i].rotation) % 360));
        dst.addPage(page);
      });
      const out = await dst.save();
      downloadBlob(
        new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        `${stripExtension(file.name)}-organized.pdf`
      );
      showToast(`Saved PDF (${pages.length} page${pages.length === 1 ? '' : 's'})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        label={file ? `${file.name} (${pages.length} / ${totalOriginal} active pages)` : 'Drop a PDF to rotate, reorder, or remove pages'}
        onFiles={(list) => list[0] && void loadPdf(list[0])}
      />
      {error && <div className="sxi-alert is-error">{error}</div>}
      {file && (
        <>
          <div className="panel-box" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end' }}>
            <div className="field-group" style={{ flex: '1 1 220px' }}>
              <label className="field-label">
                <span>Remove pages by range (1 – {totalOriginal})</span>
                <span>e.g. 2-4, 9</span>
              </label>
              <input
                className="sxi-input mono"
                placeholder="2-4, 9"
                value={removeRangeText}
                onChange={(e) => setRemoveRangeText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyRemoveRange()}
              />
            </div>
            <button type="button" className="btn btn-danger btn-sm" onClick={applyRemoveRange}>
              <Trash2 size={13} /> Remove Range
            </button>
            {pages.length < totalOriginal && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetPages}>
                Restore All ({totalOriginal})
              </button>
            )}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => rotateAll(90)}>
              Rotate All +90°
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => rotateAll(180)}>
              Rotate All 180°
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy || !pages.length} onClick={exportPdf}>
              <Download size={13} /> {busy ? 'Building…' : `Export PDF (${pages.length} pg)`}
            </button>
          </div>
          <div className="file-list" style={{ maxHeight: 360, overflowY: 'auto' }}>
            {pages.map((p, pos) => (
              <div key={`${p.index}-${pos}`} className="file-row">
                <div className="file-row-info">
                  <span className="mono" style={{ color: 'var(--accent-blue-ink)' }}>
                    #{pos + 1}
                  </span>
                  <span className="file-row-name">Original Page {p.index + 1}</span>
                  <span className="file-row-meta">Rotation: {p.rotation}°</span>
                </div>
                <div className="toolbar-row">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => rotateOne(pos)}>
                    +90°
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={pos === 0} onClick={() => move(pos, -1)}>
                    <ArrowUp size={12} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={pos === pages.length - 1} onClick={() => move(pos, 1)}>
                    <ArrowDown size={12} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setPages(pages.filter((_, i) => i !== pos))}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 4. WATERMARK & PAGE NUMBERS
export function PdfWatermarkTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [opacity, setOpacity] = useState(0.22);
  const [fontSize, setFontSize] = useState(48);
  const [addNumbers, setAddNumbers] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile(staged);
  }, [consumeStagedFile]);

  const applyStamp = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();
        if (text.trim()) {
          const textW = font.widthOfTextAtSize(text, fontSize);
          page.drawText(text, {
            x: Math.max(20, width / 2 - textW / 2.6),
            y: height / 2 - fontSize / 2,
            size: fontSize,
            font,
            color: rgb(0.45, 0.48, 0.55),
            opacity,
            rotate: degrees(35)
          });
        }
        if (addNumbers) {
          const label = `${idx + 1} / ${total}`;
          const lw = font.widthOfTextAtSize(label, 10);
          page.drawText(label, {
            x: width / 2 - lw / 2,
            y: 18,
            size: 10,
            font,
            color: rgb(0.35, 0.38, 0.44),
            opacity: 0.85
          });
        }
      });

      const out = await doc.save();
      downloadBlob(
        new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        `${stripExtension(file.name)}-stamped.pdf`
      );
      showToast(`Stamped ${total} page(s)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a PDF to watermark or number pages'}
        onFiles={(list) => list[0] && setFile(list[0])}
      />
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Watermark Text</label>
          <input className="sxi-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Leave blank for numbers only" />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Opacity</span>
            <span>{Math.round(opacity * 100)}%</span>
          </label>
          <input type="range" className="sxi-range" min={0.05} max={0.85} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Font Size</span>
            <span>{fontSize}pt</span>
          </label>
          <input type="range" className="sxi-range" min={18} max={96} step={2} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-between">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
          <input type="checkbox" checked={addNumbers} onChange={(e) => setAddNumbers(e.target.checked)} />
          Stamp bottom-center page numbers (1 / N)
        </label>
        <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={applyStamp}>
          <Download size={14} /> {busy ? 'Stamping…' : 'Apply & Download PDF'}
        </button>
      </div>
    </div>
  );
}

// 5. PDF TO IMAGES
export function PdfToImageTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState(1.8);
  const [previews, setPreviews] = useState<{ page: number; dataUrl: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile(staged);
  }, [consumeStagedFile]);

  const renderPages = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setPreviews([]);
    try {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

      const data = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data }).promise;
      const results: { page: number; dataUrl: string }[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        results.push({ page: i, dataUrl: canvas.toDataURL(format, 0.92) });
      }
      setPreviews(results);
      showToast(`Rendered ${results.length} page(s)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF rendering failed.');
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (!previews.length || !file) return;
    const zip = new JSZip();
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const base = stripExtension(file.name);
    previews.forEach((p) => {
      const b64 = p.dataUrl.split(',')[1];
      zip.file(`${base}-page-${String(p.page).padStart(3, '0')}.${ext}`, b64, { base64: true });
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, `${base}-images.zip`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a PDF to render pages as images'}
        onFiles={(list) => list[0] && setFile(list[0])}
      />
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Output Format</label>
          <select className="sxi-select" value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}>
            <option value="image/png">PNG (Lossless)</option>
            <option value="image/jpeg">JPEG (Compact)</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Render Scale</span>
            <span>{scale.toFixed(1)}×</span>
          </label>
          <input type="range" className="sxi-range" min={1} max={3} step={0.2} value={scale} onChange={(e) => setScale(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={renderPages}>
          {busy ? 'Rendering…' : 'Render Pages'}
        </button>
        {previews.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={downloadZip}>
            <Download size={14} /> Download All ({previews.length}) as ZIP
          </button>
        )}
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      {previews.length > 0 && (
        <div className="panel-grid-3">
          {previews.map((p) => (
            <div key={p.page} className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <img src={p.dataUrl} alt={`Page ${p.page}`} style={{ width: '100%', border: '1px solid var(--border)' }} />
              <div className="toolbar-between">
                <span className="mono" style={{ fontSize: '0.72rem' }}>Page {p.page}</span>
                <a
                  href={p.dataUrl}
                  download={`page-${p.page}.${format === 'image/png' ? 'png' : 'jpg'}`}
                  className="btn btn-ghost btn-sm"
                >
                  Save
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 6. IMAGES TO PDF
export function ImageToPdfTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [items, setItems] = useState<{ file: File; preview: string }[]>([]);
  const [fitMode, setFitMode] = useState<'fit' | 'a4'>('a4');
  const [busy, setBusy] = useState(false);

  const addImages = async (added: File[]) => {
    const built = await Promise.all(added.map(async (file) => ({ file, preview: await readFileAsDataURL(file) })));
    setItems((prev) => [...prev, ...built]);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void addImages([staged]);
  }, [consumeStagedFile]);

  const toPngBytes = async (file: File): Promise<{ bytes: Uint8Array; isJpg: boolean }> => {
    if (file.type === 'image/jpeg') {
      return { bytes: new Uint8Array(await file.arrayBuffer()), isJpg: true };
    }
    if (file.type === 'image/png') {
      return { bytes: new Uint8Array(await file.arrayBuffer()), isJpg: false };
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')?.drawImage(img, 0, 0);
      const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
      return { bytes: new Uint8Array(await blob.arrayBuffer()), isJpg: false };
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const buildPdf = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const { file } of items) {
        const { bytes, isJpg } = await toPngBytes(file);
        const embedded = isJpg ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes);
        if (fitMode === 'fit') {
          const page = pdf.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        } else {
          const pageW = 595.28;
          const pageH = 841.89;
          const margin = 32;
          const scale = Math.min((pageW - margin * 2) / embedded.width, (pageH - margin * 2) / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = pdf.addPage([pageW, pageH]);
          page.drawImage(embedded, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH
          });
        }
      }
      const out = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'projectx-images.pdf');
      showToast(`Created PDF from ${items.length} image(s)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="image/png,image/jpeg,image/webp"
        multiple
        label="Drop PNG, JPEG, or WebP images here"
        sublabel="Images are embedded locally into a single vector-container PDF"
        onFiles={(added) => void addImages(added)}
      />
      {items.length > 0 && (
        <>
          <div className="file-list">
            {items.map((it, i) => (
              <div key={`${it.file.name}-${i}`} className="file-row">
                <div className="file-row-info">
                  <img src={it.preview} alt={it.file.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 2, border: '1px solid var(--border)', flexShrink: 0 }} />
                  <span className="file-row-name">{it.file.name}</span>
                  <span className="file-row-meta">{formatBytes(it.file.size)}</span>
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="toolbar-between">
            <select className="sxi-select" style={{ width: 'auto' }} value={fitMode} onChange={(e) => setFitMode(e.target.value as 'fit' | 'a4')}>
              <option value="a4">A4 Portrait (centered with margin)</option>
              <option value="fit">Exact Image Dimensions</option>
            </select>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={buildPdf}>
              <Download size={14} /> {busy ? 'Generating…' : `Create PDF (${items.length} pages)`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
