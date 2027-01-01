import { useEffect, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import { diffLines } from 'diff';
import { Download, Eraser } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, formatBytes, stripExtension } from '../../utils/fileHelpers';

// 1. INTERACTIVE HAND-DRAWN SIGNATURE PAD -> EMBED ON PDF
export function PdfSignPadEngine() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [inkColor, setInkColor] = useState('#111827');
  const [target, setTarget] = useState<'last' | 'first' | 'all'>('last');
  const [posX, setPosX] = useState(360);
  const [posY, setPosY] = useState(72);
  const [sigW, setSigW] = useState(160);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile(staged);
  }, [consumeStagedFile]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const c = canvasRef.current;
    if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  const applySignature = async () => {
    if (!file || !canvasRef.current) return;
    setBusy(true);
    try {
      const pngBlob = await new Promise<Blob>((r) => canvasRef.current!.toBlob((b) => r(b!), 'image/png'));
      const pngBytes = await pngBlob.arrayBuffer();
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const embedded = await doc.embedPng(pngBytes);
      const sigH = (embedded.height / embedded.width) * sigW;
      const pages = doc.getPages();
      const indices =
        target === 'all' ? pages.map((_, i) => i) : target === 'first' ? [0] : [Math.max(0, pages.length - 1)];

      indices.forEach((idx) => {
        pages[idx].drawImage(embedded, { x: posX, y: posY, width: sigW, height: sigH });
      });

      const out = await doc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-signed.pdf`);
      showToast(`Signed ${indices.length} page(s) locally`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a PDF to sign with your drawn signature'} onFiles={(l) => l[0] && setFile(l[0])} />
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div className="toolbar-between">
          <div className="field-label">Draw Your Signature Below (Mouse / Touch / Stylus)</div>
          <div className="toolbar-row">
            <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} style={{ width: 34, height: 28 }} />
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearPad}><Eraser size={12} /> Clear Pad</button>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={640}
          height={180}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          style={{ width: '100%', height: 160, background: '#ffffff', border: '1px solid var(--border)', borderRadius: 2, touchAction: 'none', cursor: 'crosshair' }}
        />
      </div>
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Apply To Pages</label>
          <select className="sxi-select" value={target} onChange={(e) => setTarget(e.target.value as typeof target)}>
            <option value="last">Last Page</option>
            <option value="first">First Page</option>
            <option value="all">Every Page</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">Position X / Y (pt)</label>
          <div className="toolbar-row">
            <input type="number" className="sxi-input mono" value={posX} onChange={(e) => setPosX(Number(e.target.value))} />
            <input type="number" className="sxi-input mono" value={posY} onChange={(e) => setPosY(Number(e.target.value))} />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label"><span>Signature Width</span><span>{sigW}pt</span></label>
          <input type="range" className="sxi-range" min={80} max={320} value={sigW} onChange={(e) => setSigW(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={applySignature}>
          <Download size={14} /> {busy ? 'Embedding…' : 'Sign & Download PDF'}
        </button>
      </div>
    </div>
  );
}

// 2. PDF PAGE LAYOUT / REVERSE / ODD-EVEN / INTERLEAVE / N-UP / RESIZE / MARGINS
export function PdfLayoutEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [mode, setMode] = useState<string>(tool.id);
  const [marginPt, setMarginPt] = useState(36);
  const [oddOrEven, setOddOrEven] = useState<'odd' | 'even'>('odd');
  const [pagePreset, setPagePreset] = useState<'a4' | 'letter' | 'legal'>('a4');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) setFile1(staged);
  }, [consumeStagedFile]);

  const run = async () => {
    if (!file1) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file1.arrayBuffer());
      const dst = await PDFDocument.create();

      if (mode === 'pdf-reverse') {
        const idx = src.getPageIndices().reverse();
        (await dst.copyPages(src, idx)).forEach((p) => dst.addPage(p));
      } else if (mode === 'pdf-duplicate') {
        const idx = src.getPageIndices().flatMap((i) => [i, i]);
        (await dst.copyPages(src, idx)).forEach((p) => dst.addPage(p));
      } else if (mode === 'pdf-extract-odd-even') {
        const idx = src.getPageIndices().filter((i) => (oddOrEven === 'odd' ? i % 2 === 0 : i % 2 === 1));
        (await dst.copyPages(src, idx)).forEach((p) => dst.addPage(p));
      } else if (mode === 'pdf-interleave' && file2) {
        const src2 = await PDFDocument.load(await file2.arrayBuffer());
        const max = Math.max(src.getPageCount(), src2.getPageCount());
        for (let i = 0; i < max; i++) {
          if (i < src.getPageCount()) {
            const [p] = await dst.copyPages(src, [i]);
            dst.addPage(p);
          }
          if (i < src2.getPageCount()) {
            const [p] = await dst.copyPages(src2, [i]);
            dst.addPage(p);
          }
        }
      } else if (mode === 'pdf-n-up' || mode === 'pdf-booklet') {
        const embedded = await dst.embedPages(src.getPages());
        const sheetW = 841.89;
        const sheetH = 595.28;
        for (let i = 0; i < embedded.length; i += 2) {
          const sheet = dst.addPage([sheetW, sheetH]);
          const left = embedded[i];
          const s1 = Math.min((sheetW / 2 - 24) / left.width, (sheetH - 24) / left.height);
          sheet.drawPage(left, { x: 12, y: (sheetH - left.height * s1) / 2, width: left.width * s1, height: left.height * s1 });
          if (embedded[i + 1]) {
            const right = embedded[i + 1];
            const s2 = Math.min((sheetW / 2 - 24) / right.width, (sheetH - 24) / right.height);
            sheet.drawPage(right, { x: sheetW / 2 + 12, y: (sheetH - right.height * s2) / 2, width: right.width * s2, height: right.height * s2 });
          }
        }
      } else {
        // Resize / Margins / Crop
        const dims = pagePreset === 'letter' ? [612, 792] : pagePreset === 'legal' ? [612, 1008] : [595.28, 841.89];
        const embedded = await dst.embedPages(src.getPages());
        embedded.forEach((ep) => {
          const page = dst.addPage([dims[0], dims[1]]);
          const availW = Math.max(40, dims[0] - marginPt * 2);
          const availH = Math.max(40, dims[1] - marginPt * 2);
          const scale = Math.min(availW / ep.width, availH / ep.height);
          const dw = ep.width * scale;
          const dh = ep.height * scale;
          page.drawPage(ep, { x: (dims[0] - dw) / 2, y: (dims[1] - dh) / 2, width: dw, height: dh });
        });
      }

      const out = await dst.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file1.name)}-${mode}.pdf`);
      showToast(`Exported ${dst.getPageCount()}-page PDF`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file1 ? `${file1.name} (${formatBytes(file1.size)})` : `Drop PDF for ${tool.name}`} onFiles={(l) => l[0] && setFile1(l[0])} />
      {mode === 'pdf-interleave' && (
        <FileDrop accept=".pdf,application/pdf" label={file2 ? `Second PDF: ${file2.name}` : 'Drop Second PDF to interleave (A1, B1, A2, B2…)'} onFiles={(l) => l[0] && setFile2(l[0])} />
      )}
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Operation</label>
          <select className="sxi-select" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="pdf-reverse">Reverse Page Order</option>
            <option value="pdf-duplicate">Duplicate Every Page</option>
            <option value="pdf-extract-odd-even">Extract Odd / Even Pages</option>
            <option value="pdf-interleave">Interleave Two PDFs</option>
            <option value="pdf-n-up">2-Up Landscape Sheet</option>
            <option value="pdf-resize">Resize / Add Margins</option>
          </select>
        </div>
        {mode === 'pdf-extract-odd-even' ? (
          <div className="field-group">
            <label className="field-label">Keep Pages</label>
            <select className="sxi-select" value={oddOrEven} onChange={(e) => setOddOrEven(e.target.value as 'odd' | 'even')}>
              <option value="odd">Odd Pages (1, 3, 5…)</option>
              <option value="even">Even Pages (2, 4, 6…)</option>
            </select>
          </div>
        ) : (
          <div className="field-group">
            <label className="field-label">Page Size</label>
            <select className="sxi-select" value={pagePreset} onChange={(e) => setPagePreset(e.target.value as typeof pagePreset)}>
              <option value="a4">A4 (595 × 842 pt)</option>
              <option value="letter">US Letter (612 × 792 pt)</option>
              <option value="legal">US Legal (612 × 1008 pt)</option>
            </select>
          </div>
        )}
        <div className="field-group">
          <label className="field-label"><span>Margin Padding</span><span>{marginPt}pt</span></label>
          <input type="range" className="sxi-range" min={0} max={108} value={marginPt} onChange={(e) => setMarginPt(Number(e.target.value))} />
        </div>
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file1 || busy || (mode === 'pdf-interleave' && !file2)} onClick={run}>
          <Download size={14} /> {busy ? 'Processing…' : 'Process & Download PDF'}
        </button>
      </div>
    </div>
  );
}

// 3. PDF SIDE-BY-SIDE COMPARE
export function PdfCompareEngine() {
  const [f1, setF1] = useState<File | null>(null);
  const [f2, setF2] = useState<File | null>(null);
  const [diffResult, setDiffResult] = useState<{ added?: boolean; removed?: boolean; value: string }[]>([]);
  const [busy, setBusy] = useState(false);

  const extractAllText = async (file: File) => {
    const pdfjs = await import('pdfjs-dist');
    const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 40); i++) {
      const p = await pdf.getPage(i);
      const tc = await p.getTextContent();
      pages.push(tc.items.map((it) => ('str' in it ? it.str : '')).join(' '));
    }
    return pages.join('\n');
  };

  const compare = async () => {
    if (!f1 || !f2) return;
    setBusy(true);
    try {
      const [t1, t2] = await Promise.all([extractAllText(f1), extractAllText(f2)]);
      setDiffResult(diffLines(t1, t2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <FileDrop accept=".pdf,application/pdf" label={f1 ? `Original: ${f1.name}` : 'Drop Original PDF'} onFiles={(l) => l[0] && setF1(l[0])} />
        <FileDrop accept=".pdf,application/pdf" label={f2 ? `Revised: ${f2.name}` : 'Drop Revised PDF'} onFiles={(l) => l[0] && setF2(l[0])} />
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!f1 || !f2 || busy} onClick={compare}>
          {busy ? 'Comparing PDFs…' : 'Compare Text Differences'}
        </button>
      </div>
      {diffResult.length > 0 && (
        <div className="panel-box mono" style={{ fontSize: '0.78rem', whiteSpace: 'pre-wrap', maxHeight: 380, overflowY: 'auto' }}>
          {diffResult.map((part, i) => (
            <span
              key={i}
              style={{
                background: part.added ? 'rgba(34,197,94,0.18)' : part.removed ? 'rgba(239,68,68,0.18)' : 'transparent',
                color: part.added ? 'var(--accent-green)' : part.removed ? 'var(--accent-red)' : 'var(--text-body)'
              }}
            >
              {part.value}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// 4. OFFICE (.DOCX / .XLSX / .PPTX) -> VECTOR PDF
export function OfficeToPdfEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState('');
  const [error, setError] = useState('');

  const parseOffice = async (f: File) => {
    setFile(f);
    setError('');
    setExtracted('');
    try {
      const zip = await JSZip.loadAsync(await f.arrayBuffer());
      const parser = new DOMParser();
      const lines: string[] = [];

      if (zip.file('word/document.xml')) {
        const xml = await zip.file('word/document.xml')!.async('string');
        const doc = parser.parseFromString(xml, 'application/xml');
        Array.from(doc.getElementsByTagName('w:p')).forEach((p) => {
          const txt = Array.from(p.getElementsByTagName('w:t')).map((t) => t.textContent || '').join('');
          if (txt.trim()) lines.push(txt);
        });
      } else if (zip.file('xl/sharedStrings.xml')) {
        const xml = await zip.file('xl/sharedStrings.xml')!.async('string');
        const doc = parser.parseFromString(xml, 'application/xml');
        Array.from(doc.getElementsByTagName('t')).forEach((t) => {
          if (t.textContent?.trim()) lines.push(t.textContent.trim());
        });
      } else {
        const slides = Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k)).sort();
        for (const s of slides) {
          const xml = await zip.file(s)!.async('string');
          const doc = parser.parseFromString(xml, 'application/xml');
          const txt = Array.from(doc.getElementsByTagName('a:t')).map((t) => t.textContent || '').join(' ');
          if (txt.trim()) lines.push(`[${s.split('/').pop()}] ${txt}`);
        }
      }

      if (!lines.length) throw new Error('No readable OOXML text content found.');
      setExtracted(lines.join('\n\n'));
      showToast(`Parsed ${lines.length} block(s) from ${f.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not parse Office document.');
    }
  };

  const exportPdf = async () => {
    if (!extracted.trim()) return;
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pageW = 595.28, pageH = 841.89, margin = 48, maxW = pageW - margin * 2, size = 11, lh = 16;
    let page = pdf.addPage([pageW, pageH]);
    let y = pageH - margin;
    for (const para of extracted.split('\n')) {
      const safe = para.replace(/[^\x20-\x7E]/g, ' ');
      const words = safe.split(/\s+/);
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (font.widthOfTextAtSize(test, size) > maxW && line) {
          if (y < margin + lh) { page = pdf.addPage([pageW, pageH]); y = pageH - margin; }
          page.drawText(line, { x: margin, y, size, font, color: rgb(0.1, 0.1, 0.12) });
          y -= lh; line = w;
        } else { line = test; }
      }
      if (line) {
        if (y < margin + lh) { page = pdf.addPage([pageW, pageH]); y = pageH - margin; }
        page.drawText(line, { x: margin, y, size, font, color: rgb(0.1, 0.1, 0.12) });
        y -= lh;
      } else { y -= 8; }
    }
    const out = await pdf.save();
    downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file?.name || tool.id)}.pdf`);
    showToast('Converted Office document to PDF locally');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept=".docx,.xlsx,.pptx" label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop a .DOCX, .XLSX, or .PPTX file for ${tool.name}`} sublabel="OOXML unpacked locally with JSZip + DOMParser · Zero uploads" onFiles={(l) => l[0] && void parseOffice(l[0])} />
      {error && <div className="sxi-alert is-error">{error}</div>}
      {extracted && (
        <>
          <textarea className="sxi-textarea" style={{ minHeight: 240 }} value={extracted} onChange={(e) => setExtracted(e.target.value)} />
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" onClick={exportPdf}><Download size={14} /> Export Vector PDF</button>
          </div>
        </>
      )}
    </div>
  );
}
