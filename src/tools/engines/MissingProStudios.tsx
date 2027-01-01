import { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { PDFDocument, PDFName, rgb } from 'pdf-lib';
import { ChevronLeft, ChevronRight, Copy, Dices, Download, RefreshCw, RotateCw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, downloadBlob, formatBytes, loadImageElement, readFileAsDataURL, stripExtension } from '../../utils/fileHelpers';

// 1. BATCH IMAGE TRANSFORM STUDIO (batch-crop, batch-rotate, batch-compress, batch-images)
export function BatchImageTransformStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [items, setItems] = useState<{ file: File; preview: string }[]>([]);
  const [aspect, setAspect] = useState<'original' | '1:1' | '4:5' | '16:9' | '9:16' | '4:3'>(tool.id === 'batch-crop' ? '1:1' : 'original');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [rot, setRot] = useState<0 | 90 | 180 | 270>(tool.id === 'batch-rotate' ? 90 : 0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [maxW, setMaxW] = useState(tool.id === 'batch-compress' ? 1600 : 0);
  const [mime, setMime] = useState<'image/webp' | 'image/jpeg' | 'image/png'>(tool.id === 'batch-compress' ? 'image/webp' : 'image/png');
  const [quality, setQuality] = useState(0.84);
  const [busy, setBusy] = useState(false);

  const addFiles = async (added: File[]) => {
    const built = await Promise.all(added.map(async (file) => ({ file, preview: await readFileAsDataURL(file) })));
    setItems((p) => [...p, ...built]);
  };

  const runBatchZip = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      const ext = mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : 'png';
      for (const { file: f, preview } of items) {
        const img = await loadImageElement(preview);
        const swapped = rot === 90 || rot === 270;
        const rw = swapped ? img.naturalHeight : img.naturalWidth;
        const rh = swapped ? img.naturalWidth : img.naturalHeight;

        const tmp = document.createElement('canvas');
        tmp.width = rw;
        tmp.height = rh;
        const tctx = tmp.getContext('2d')!;
        tctx.translate(rw / 2, rh / 2);
        tctx.rotate((rot * Math.PI) / 180);
        tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        tctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

        let cw = rw;
        let ch = rh;
        if (aspect !== 'original') {
          const [aw, ah] = aspect.split(':').map(Number);
          const ratio = aw / ah;
          if (rw / rh > ratio) cw = Math.round(rh * ratio);
          else ch = Math.round(rw / ratio);
        }
        const sx = Math.round(((rw - cw) * posX) / 100);
        const sy = Math.round(((rh - ch) * posY) / 100);
        const scale = maxW > 0 && cw > maxW ? maxW / cw : 1;
        const outW = Math.max(1, Math.round(cw * scale));
        const outH = Math.max(1, Math.round(ch * scale));

        const out = document.createElement('canvas');
        out.width = outW;
        out.height = outH;
        const octx = out.getContext('2d')!;
        if (mime === 'image/jpeg') {
          octx.fillStyle = '#ffffff';
          octx.fillRect(0, 0, outW, outH);
        }
        octx.drawImage(tmp, sx, sy, cw, ch, 0, 0, outW, outH);
        const blob = await new Promise<Blob>((res) => out.toBlob((b) => res(b!), mime, quality));
        zip.file(`${stripExtension(f.name)}.${ext}`, blob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `projectx-${tool.id}-${items.length}.zip`);
      showToast(`Processed ${items.length} images into ZIP`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop
        accept="image/*"
        multiple
        label={items.length ? `${items.length} image(s) queued` : `Drop multiple images for ${tool.name}`}
        sublabel="Crop, rotate, flip, resize, compress & export all images in one ZIP"
        onFiles={(added) => void addFiles(added)}
      />
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Crop Aspect Ratio</label>
          <select className="sxi-select" value={aspect} onChange={(e) => setAspect(e.target.value as typeof aspect)}>
            <option value="original">Original (No Crop)</option>
            <option value="1:1">1:1 Square</option>
            <option value="4:5">4:5 Portrait</option>
            <option value="9:16">9:16 Vertical</option>
            <option value="16:9">16:9 Widescreen</option>
            <option value="4:3">4:3 Classic</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">Rotate</label>
          <select className="sxi-select" value={rot} onChange={(e) => setRot(Number(e.target.value) as 0 | 90 | 180 | 270)}>
            <option value={0}>0°</option>
            <option value={90}>90° Clockwise</option>
            <option value={180}>180°</option>
            <option value={270}>270° (90° CCW)</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">Output Format</label>
          <select className="sxi-select" value={mime} onChange={(e) => setMime(e.target.value as typeof mime)}>
            <option value="image/webp">WebP</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>

      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label"><span>Crop Horizontal</span><span>{posX}%</span></label>
          <input type="range" className="sxi-range" min={0} max={100} value={posX} onChange={(e) => setPosX(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label"><span>Crop Vertical</span><span>{posY}%</span></label>
          <input type="range" className="sxi-range" min={0} max={100} value={posY} onChange={(e) => setPosY(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label"><span>Quality ({Math.round(quality * 100)}%)</span><span>Max W: {maxW || 'Full'}</span></label>
          <div className="toolbar-row">
            <input type="range" className="sxi-range" style={{ flex: 1 }} min={0.2} max={1} step={0.02} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            <input type="number" className="sxi-input mono" style={{ width: 88 }} placeholder="Max W" value={maxW || ''} onChange={(e) => setMaxW(Math.max(0, Number(e.target.value)))} />
          </div>
        </div>
      </div>

      <div className="toolbar-row">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
          <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} /> Flip Horizontal
        </label>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
          <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} /> Flip Vertical
        </label>
      </div>

      {items.length > 0 && (
        <>
          <div className="file-list" style={{ maxHeight: 260, overflowY: 'auto' }}>
            {items.map((it, i) => (
              <div key={`${it.file.name}-${i}`} className="file-row">
                <div className="file-row-info">
                  <img src={it.preview} alt={it.file.name} style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 2, border: '1px solid var(--border)', flexShrink: 0 }} />
                  <span className="file-row-name">{it.file.name}</span>
                  <span className="file-row-meta">{formatBytes(it.file.size)}</span>
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(items.filter((_, idx) => idx !== i))}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={runBatchZip}>
              <Download size={14} /> {busy ? 'Processing…' : `Process ${items.length} Image(s) → ZIP`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setItems([])}>Clear All</button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. INTERACTIVE IMAGE VIEWER STUDIO (zoom, pan, rotate, keyboard arrows)
export function ImageViewerStudio() {
  const { consumeStagedFile } = useApp();
  const [items, setItems] = useState<{ file: File; url: string; w: number; h: number }[]>([]);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [rot, setRot] = useState(0);

  const addFiles = async (added: File[]) => {
    const built = await Promise.all(
      added.map(async (file) => {
        const url = await readFileAsDataURL(file);
        const img = await loadImageElement(url);
        return { file, url, w: img.naturalWidth, h: img.naturalHeight };
      })
    );
    setItems((p) => [...p, ...built]);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void addFiles([staged]);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!items.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + items.length) % items.length);
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(400, z + 25));
      if (e.key === '-') setZoom((z) => Math.max(25, z - 25));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [items.length]);

  const current = items[idx];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop
        accept="image/*"
        multiple
        label={current ? `${current.file.name} (${idx + 1} / ${items.length})` : 'Drop one or more images to zoom, rotate & flip through with arrow keys'}
        onFiles={(l) => void addFiles(l)}
      />
      {current && (
        <>
          <div className="toolbar-between">
            <div className="toolbar-row">
              <button type="button" className="btn btn-secondary btn-sm" disabled={items.length < 2} onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}><ChevronLeft size={13} /> Prev</button>
              <button type="button" className="btn btn-secondary btn-sm" disabled={items.length < 2} onClick={() => setIdx((i) => (i + 1) % items.length)}>Next <ChevronRight size={13} /></button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setZoom((z) => Math.max(25, z - 25))}><ZoomOut size={13} /></button>
              <span className="mono" style={{ fontSize: '0.76rem' }}>{zoom}%</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setZoom((z) => Math.min(400, z + 25))}><ZoomIn size={13} /></button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRot((r) => (r + 90) % 360)}><RotateCw size={13} /> {rot}°</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setZoom(100); setRot(0); }}>Fit</button>
            </div>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {current.w}×{current.h} · {formatBytes(current.file.size)}
            </span>
          </div>
          <div className="panel-box" style={{ overflow: 'auto', maxHeight: 540, textAlign: 'center', background: '#050507' }}>
            <img
              src={current.url}
              alt={current.file.name}
              style={{
                width: `${zoom}%`,
                maxWidth: zoom <= 100 ? '100%' : 'none',
                transform: `rotate(${rot}deg)`,
                transition: 'transform 0.15s ease'
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}

// 3. COLOR BLINDNESS SIMULATOR STUDIO (Images + Palettes across 6 CVD matrices)
const CVD_MATRICES: Record<string, { label: string; m: number[] }> = {
  normal: { label: 'Normal Vision', m: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
  protanopia: { label: 'Protanopia (No Red)', m: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758] },
  deuteranopia: { label: 'Deuteranopia (No Green)', m: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7] },
  tritanopia: { label: 'Tritanopia (No Blue)', m: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525] },
  protanomaly: { label: 'Protanomaly (Weak Red)', m: [0.817, 0.183, 0, 0.333, 0.667, 0, 0, 0.125, 0.875] },
  deuteranomaly: { label: 'Deuteranomaly (Weak Green)', m: [0.8, 0.2, 0, 0.258, 0.742, 0, 0, 0.142, 0.858] },
  achromatopsia: { label: 'Achromatopsia (Monochrome)', m: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114] }
};

function simHex(hex: string, m: number[]): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const nr = Math.min(255, Math.max(0, Math.round(r * m[0] + g * m[1] + b * m[2])));
  const ng = Math.min(255, Math.max(0, Math.round(r * m[3] + g * m[4] + b * m[5])));
  const nb = Math.min(255, Math.max(0, Math.round(r * m[6] + g * m[7] + b * m[8])));
  return `#${[nr, ng, nb].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

export function ColorBlindnessStudio() {
  const { showToast } = useApp();
  const [mode, setMode] = useState<string>('deuteranopia');
  const [palette, setPalette] = useState(['#ef4444', '#22c55e', '#2563eb', '#f59e0b', '#a855f7']);
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const c = canvasRef.current!;
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, c.width, c.height);
      const d = id.data;
      const m = CVD_MATRICES[mode].m;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        d[i] = Math.min(255, r * m[0] + g * m[1] + b * m[2]);
        d[i + 1] = Math.min(255, r * m[3] + g * m[4] + b * m[5]);
        d[i + 2] = Math.min(255, r * m[6] + g * m[7] + b * m[8]);
      }
      ctx.putImageData(id, 0, 0);
    })();
  }, [srcUrl, mode]);

  const m = CVD_MATRICES[mode].m;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="toolbar-row">
        {Object.entries(CVD_MATRICES).map(([k, v]) => (
          <button key={k} type="button" className={`tab-btn ${mode === k ? 'is-active' : ''}`} onClick={() => setMode(k)}>
            {v.label}
          </button>
        ))}
      </div>

      {/* Palette simulator */}
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="field-label">Palette Vision Comparison ({CVD_MATRICES[mode].label})</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.6rem' }}>
          {palette.map((hex, i) => {
            const sim = simHex(hex, m);
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <input type="color" value={hex} onChange={(e) => setPalette(palette.map((x, idx) => (idx === i ? e.target.value : x)))} style={{ width: '100%', height: 34, border: '1px solid var(--border)', background: 'transparent' }} />
                <div style={{ height: 42, background: sim, border: '1px solid var(--border)', borderRadius: 2 }} />
                <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{hex} → {sim}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Image simulator */}
      <FileDrop
        accept="image/*"
        label={file ? file.name : 'Or drop any image / UI screenshot to simulate color vision deficiency'}
        onFiles={async (l) => { if (l[0]) { setFile(l[0]); setSrcUrl(await readFileAsDataURL(l[0])); } }}
      />
      {srcUrl && (
        <>
          <div className="panel-grid-2">
            <div className="panel-box" style={{ textAlign: 'center' }}>
              <div className="field-label" style={{ marginBottom: '0.5rem' }}>Original</div>
              <img src={srcUrl} alt="Original" style={{ maxWidth: '100%', maxHeight: 360 }} />
            </div>
            <div className="panel-box" style={{ textAlign: 'center' }}>
              <div className="field-label" style={{ marginBottom: '0.5rem' }}>{CVD_MATRICES[mode].label}</div>
              <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 360 }} />
            </div>
          </div>
          <div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => canvasRef.current?.toBlob((b) => { if (b && file) { downloadBlob(b, `${stripExtension(file.name)}-${mode}.png`); showToast('Downloaded simulated PNG'); } }, 'image/png')}
            >
              <Download size={13} /> Download Simulated Image
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 4. PDF WATERMARK CLEANER / STRIPPER (pdf-watermark-remover)
export function PdfWatermarkCleanerStudio() {
  const { showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [stripAnnots, setStripAnnots] = useState(true);
  const [maskHeaderPx, setMaskHeaderPx] = useState(0);
  const [maskFooterPx, setMaskFooterPx] = useState(0);
  const [busy, setBusy] = useState(false);

  const cleanPdf = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      let removedAnnots = 0;
      for (const page of doc.getPages()) {
        if (stripAnnots && page.node.has(PDFName.of('Annots'))) {
          page.node.delete(PDFName.of('Annots'));
          removedAnnots++;
        }
        const { width, height } = page.getSize();
        if (maskHeaderPx > 0) {
          page.drawRectangle({ x: 0, y: height - maskHeaderPx, width, height: maskHeaderPx, color: rgb(1, 1, 1) });
        }
        if (maskFooterPx > 0) {
          page.drawRectangle({ x: 0, y: 0, width, height: maskFooterPx, color: rgb(1, 1, 1) });
        }
      }
      const out = await doc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), `${stripExtension(file.name)}-cleaned.pdf`);
      showToast(`Cleaned PDF (${removedAnnots} annotation layer(s) stripped)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept=".pdf,application/pdf" label={file ? file.name : 'Drop a PDF to strip watermark annotations & header/footer stamps'} onFiles={(l) => l[0] && setFile(l[0])} />
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: 'var(--text-main)' }}>
          <input type="checkbox" checked={stripAnnots} onChange={(e) => setStripAnnots(e.target.checked)} />
          Strip PDF watermark / stamp / overlay annotation layers on all pages
        </label>
        <div className="panel-grid-2">
          <div className="field-group">
            <label className="field-label"><span>Whiteout Top Header Band</span><span>{maskHeaderPx} pt</span></label>
            <input type="range" className="sxi-range" min={0} max={120} value={maskHeaderPx} onChange={(e) => setMaskHeaderPx(Number(e.target.value))} />
          </div>
          <div className="field-group">
            <label className="field-label"><span>Whiteout Bottom Footer Band</span><span>{maskFooterPx} pt</span></label>
            <input type="range" className="sxi-range" min={0} max={120} value={maskFooterPx} onChange={(e) => setMaskFooterPx(Number(e.target.value))} />
          </div>
        </div>
        <div>
          <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={cleanPdf}>
            <Download size={14} /> {busy ? 'Cleaning…' : 'Clean & Download PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 5. GITHUB URL PARSER STUDIO
export function GitHubUrlParserStudio() {
  const { showToast } = useApp();
  const [url, setUrl] = useState('https://github.com/facebook/react/blob/main/packages/react/index.js');

  const parsed = useMemo(() => {
    try {
      const u = new URL(url.trim());
      const segs = u.pathname.replace(/^\/+|\/+$/g, '').split('/');
      const owner = segs[0] || '';
      const repo = (segs[1] || '').replace(/\.git$/, '');
      const kind = segs[2] || 'repo';
      const branch = segs[3] || 'main';
      const filePath = segs.slice(4).join('/');
      if (!owner || !repo) return null;
      return {
        owner,
        repo,
        kind,
        branch,
        filePath: filePath || '—',
        httpsClone: `https://github.com/${owner}/${repo}.git`,
        sshClone: `git@github.com:${owner}/${repo}.git`,
        zipUrl: `https://github.com/${owner}/${repo}/archive/refs/heads/${branch}.zip`,
        rawUrl: filePath ? `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}` : `https://github.com/${owner}/${repo}`
      };
    } catch {
      return null;
    }
  }, [url]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">GitHub Repository or File URL</label>
        <input className="sxi-input mono" value={url} onChange={(e) => setUrl(e.target.value)} />
      </div>
      {!parsed ? (
        <div className="sxi-alert is-error">Enter a valid GitHub URL (e.g. https://github.com/owner/repo/blob/main/README.md).</div>
      ) : (
        <>
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">Owner</div><div className="stat-cell-value">{parsed.owner}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Repository</div><div className="stat-cell-value">{parsed.repo}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Branch / Ref</div><div className="stat-cell-value">{parsed.branch}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Path</div><div className="stat-cell-value" style={{ fontSize: '0.78rem' }}>{parsed.filePath}</div></div>
          </div>
          <div className="file-list">
            {[
              ['Raw Content URL', parsed.rawUrl],
              ['HTTPS Clone', parsed.httpsClone],
              ['SSH Clone', parsed.sshClone],
              ['Archive ZIP URL', parsed.zipUrl]
            ].map(([lbl, val]) => (
              <div key={lbl} className="file-row">
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <div className="field-label">{lbl}</div>
                  <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{val}</div>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await copyToClipboard(val); showToast(`Copied ${lbl}`); }}>
                  <Copy size={12} /> Copy
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 6. REGEX ESCAPE / SPLITTER / MATCH EXTRACTOR STUDIO
export function RegexExtraStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [text, setText] = useState('Order #40219 (price: $49.99) — contact ops@example.com or dev@example.org');
  const [pattern, setPattern] = useState(tool.id === 'regex-splitter' ? '[,;\\s—]+' : '[\\w.-]+@[\\w.-]+\\.[a-z]{2,}');
  const [flags, setFlags] = useState('gi');

  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const output = useMemo(() => {
    if (tool.id === 'regex-escape') return escaped;
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
      if (tool.id === 'regex-splitter') {
        return text.split(re).filter(Boolean).join('\n');
      }
      const matches = Array.from(text.matchAll(re)).map((m) => m[0]);
      return matches.join('\n');
    } catch (e) {
      return `Regex Error: ${e instanceof Error ? e.message : 'Invalid pattern'}`;
    }
  }, [tool.id, text, pattern, flags, escaped]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {tool.id !== 'regex-escape' && (
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Regular Expression</label><input className="sxi-input mono" value={pattern} onChange={(e) => setPattern(e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Flags</label><input className="sxi-input mono" value={flags} onChange={(e) => setFlags(e.target.value)} /></div>
        </div>
      )}
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Input Text</label>
          <textarea className="sxi-textarea" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>{tool.id === 'regex-escape' ? 'Escaped Literal Regex' : tool.id === 'regex-splitter' ? 'Split Segments (1 per line)' : 'Extracted Matches (1 per line)'}</span>
            <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(output); showToast('Copied output'); }}><Copy size={11} /> Copy</button>
          </label>
          <textarea className="sxi-textarea" readOnly value={output} />
        </div>
      </div>
    </div>
  );
}

// 7. DUPLICATE WORD & REPEATED PHRASE FINDER
export function DuplicateWordPhraseStudio() {
  const [text, setText] = useState(
    'This is the the draft draft of the local utility guide. In the local utility guide, every local utility runs in your browser.'
  );
  const [ngram, setNgram] = useState(2);

  const analysis = useMemo(() => {
    const doubles = Array.from(text.matchAll(/\b([a-zA-Z0-9']+)\s+\1\b/gi)).map((m) => m[0]);
    const words = (text.toLowerCase().match(/[a-z0-9']+/g) || []);
    const wordFreq = new Map<string, number>();
    words.forEach((w) => { if (w.length > 2) wordFreq.set(w, (wordFreq.get(w) || 0) + 1); });
    const topWords = Array.from(wordFreq.entries()).filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 15);

    const phraseFreq = new Map<string, number>();
    for (let i = 0; i <= words.length - ngram; i++) {
      const p = words.slice(i, i + ngram).join(' ');
      phraseFreq.set(p, (phraseFreq.get(p) || 0) + 1);
    }
    const topPhrases = Array.from(phraseFreq.entries()).filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 15);
    return { doubles, topWords, topPhrases };
  }, [text, ngram]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <textarea className="sxi-textarea" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="toolbar-row">
        <span className="field-label">Phrase length:</span>
        {[2, 3, 4].map((n) => (
          <button key={n} type="button" className={`tab-btn ${ngram === n ? 'is-active' : ''}`} onClick={() => setNgram(n)}>{n}-word phrases</button>
        ))}
      </div>
      <div className="panel-grid-3">
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>Accidental Doubles ({analysis.doubles.length})</div>
          {analysis.doubles.length === 0 ? <div className="mono" style={{ fontSize: '0.78rem' }}>None found</div> : analysis.doubles.map((d, i) => <div key={i} className="mono" style={{ color: 'var(--accent-red)', fontSize: '0.8rem' }}>“{d}”</div>)}
        </div>
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>Overused Words</div>
          {analysis.topWords.map(([w, c]) => <div key={w} className="toolbar-between mono" style={{ fontSize: '0.78rem', padding: '2px 0' }}><span>{w}</span><strong>{c}×</strong></div>)}
        </div>
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>Repeated {ngram}-Word Phrases</div>
          {analysis.topPhrases.length === 0 ? <div className="mono" style={{ fontSize: '0.78rem' }}>None repeated</div> : analysis.topPhrases.map(([p, c]) => <div key={p} className="toolbar-between mono" style={{ fontSize: '0.78rem', padding: '2px 0' }}><span>{p}</span><strong>{c}×</strong></div>)}
        </div>
      </div>
    </div>
  );
}

// 8. FULL RANDOMIZER PRO STUDIO (Dice d4-d100 + Coin Flip + Random Names + Unique Numbers + Picker)
const FIRST_NAMES = ['Aria', 'Liam', 'Maya', 'Noah', 'Zara', 'Ethan', 'Sora', 'Lucas', 'Priya', 'Owen', 'Elena', 'Kai', 'Nora', 'Aarav', 'Chloe', 'Mateo'];
const LAST_NAMES = ['Patel', 'Chen', 'Vance', 'Kim', 'Rivera', 'Novak', 'Sato', 'Brooks', 'Sharma', 'Mercer', 'Lindqvist', 'Alvarez', 'Okafor', 'Reed'];

export function RandomProStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [sides, setSides] = useState(20);
  const [diceCount, setDiceCount] = useState(2);
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [numCount, setNumCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [items, setItems] = useState('Alice\nBob\nCharlie\nDiana\nEvan');
  const [output, setOutput] = useState('');

  const rnd = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

  const rollDice = () => {
    const rolls = Array.from({ length: diceCount }, () => rnd(sides) + 1);
    const total = rolls.reduce((a, b) => a + b, 0);
    setOutput(`${diceCount}d${sides}: [${rolls.join(', ')}] → Total = ${total}`);
  };

  const flipCoin = () => setOutput(`Coin Flip: ${rnd(2) === 0 ? 'HEADS' : 'TAILS'}`);

  const genNames = () => {
    const list = Array.from({ length: 10 }, () => {
      const f = FIRST_NAMES[rnd(FIRST_NAMES.length)];
      const l = LAST_NAMES[rnd(LAST_NAMES.length)];
      return `${f} ${l} (@${f.toLowerCase()}_${l.toLowerCase()}${rnd(99)})`;
    });
    setOutput(list.join('\n'));
  };

  const genNumbers = () => {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const span = hi - lo + 1;
    if (unique && numCount <= span) {
      const s = new Set<number>();
      while (s.size < numCount) s.add(lo + rnd(span));
      setOutput(Array.from(s).sort((a, b) => a - b).join(', '));
    } else {
      setOutput(Array.from({ length: numCount }, () => lo + rnd(span)).join(', '));
    }
  };

  const pickWinner = () => {
    const list = items.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!list.length) return;
    setOutput(`Winner: ${list[rnd(list.length)]}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {(tool.id === 'dice-roller' || tool.id === 'random-number') && (
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="field-label">Dice Roller (d4 – d100) &amp; Coin Flip</div>
          <div className="toolbar-row">
            {[4, 6, 8, 10, 12, 20, 100].map((s) => (
              <button key={s} type="button" className={`tab-btn ${sides === s ? 'is-active' : ''}`} onClick={() => setSides(s)}>d{s}</button>
            ))}
            <input type="number" className="sxi-input mono" style={{ width: 72, height: 32 }} min={1} max={20} value={diceCount} onChange={(e) => setDiceCount(Math.max(1, Math.min(20, Number(e.target.value))))} />
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary btn-sm" onClick={rollDice}><Dices size={13} /> Roll {diceCount}d{sides}</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={flipCoin}>Flip Coin (Heads / Tails)</button>
          </div>
        </div>
      )}

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="field-label">Cryptographic Random Numbers &amp; Names</div>
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Min</label><input type="number" className="sxi-input mono" value={min} onChange={(e) => setMin(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Max</label><input type="number" className="sxi-input mono" value={max} onChange={(e) => setMax(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Count</label><input type="number" className="sxi-input mono" min={1} max={50} value={numCount} onChange={(e) => setNumCount(Math.max(1, Math.min(50, Number(e.target.value))))} /></div>
        </div>
        <div className="toolbar-row">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
            <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> Unique &amp; sorted
          </label>
          <button type="button" className="btn btn-primary btn-sm" onClick={genNumbers}><RefreshCw size={13} /> Generate Numbers</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={genNames}>Generate 10 Names</button>
        </div>
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <label className="field-label">Random Picker &amp; Shuffler (one item per line)</label>
        <textarea className="sxi-textarea" style={{ minHeight: 90 }} value={items} onChange={(e) => setItems(e.target.value)} />
        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={pickWinner}>Pick Winner</button>
        </div>
      </div>

      {output && (
        <div className="panel-box toolbar-between">
          <pre className="mono" style={{ fontSize: '0.86rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{output}</pre>
          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied result'); }}><Copy size={12} /> Copy</button>
        </div>
      )}
    </div>
  );
}
