import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import { formatBytes } from '../../utils/fileHelpers';

// INTERACTIVE PDF READER & FULLSCREEN PRESENTATION VIEWER
export function PdfViewerStudio() {
  const { consumeStagedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [zoom, setZoom] = useState(1.3);
  const [pageText, setPageText] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const pdfRef = useRef<unknown>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const loadPdf = async (f: File) => {
    setFile(f);
    const pdfjs = await import('pdfjs-dist');
    const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const pdf = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
    pdfRef.current = pdf;
    setNumPages(pdf.numPages);
    setPageNum(1);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) void loadPdf(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!pdfRef.current || !canvasRef.current || !numPages) return;
    let cancelled = false;
    (async () => {
      const pdf = pdfRef.current as {
        getPage: (n: number) => Promise<{
          getViewport: (opts: { scale: number }) => { width: number; height: number };
          render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
          getTextContent: () => Promise<{ items: ({ str?: string })[] }>;
        }>;
      };
      const page = await pdf.getPage(pageNum);
      if (cancelled) return;
      const vp = page.getViewport({ scale: zoom });
      const canvas = canvasRef.current!;
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp }).promise;
      const tc = await page.getTextContent();
      if (!cancelled) setPageText(tc.items.map((it) => it.str || '').join(' '));
    })();
    return () => { cancelled = true; };
  }, [numPages, pageNum, zoom]);

  useEffect(() => {
    if (!numPages) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setPageNum((p) => Math.min(numPages, p + 1));
      if (e.key === 'ArrowLeft') setPageNum((p) => Math.max(1, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [numPages]);

  const matchCount = searchQ.trim()
    ? (pageText.toLowerCase().split(searchQ.toLowerCase()).length - 1)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a PDF to read, zoom, search text, or present fullscreen'} onFiles={(l) => l[0] && void loadPdf(l[0])} />
      {numPages > 0 && (
        <>
          <div className="panel-box toolbar-between">
            <div className="toolbar-row">
              <button type="button" className="btn btn-secondary btn-sm" disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)}><ChevronLeft size={14} /></button>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>Page {pageNum} / {numPages}</span>
              <button type="button" className="btn btn-secondary btn-sm" disabled={pageNum >= numPages} onClick={() => setPageNum((p) => p + 1)}><ChevronRight size={14} /></button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(1))))}><ZoomOut size={13} /></button>
              <span className="mono" style={{ fontSize: '0.76rem' }}>{Math.round(zoom * 100)}%</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(1))))}><ZoomIn size={13} /></button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => stageRef.current?.requestFullscreen?.()}><Maximize2 size={13} /> Present</button>
            </div>
            <div className="toolbar-row">
              <input className="sxi-input" style={{ width: 190, height: 30 }} value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Find on page…" />
              {searchQ.trim() && <span className="mono" style={{ fontSize: '0.72rem', color: matchCount > 0 ? 'var(--accent-green)' : 'var(--text-muted)' }}>{matchCount} hits</span>}
            </div>
          </div>
          <div ref={stageRef} className="panel-box" style={{ overflow: 'auto', textAlign: 'center', maxHeight: 680, background: 'var(--bg-base)' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', boxShadow: '0 8px 28px rgba(0,0,0,0.45)' }} />
          </div>
        </>
      )}
    </div>
  );
}
