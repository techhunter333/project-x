import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, Download, Lock, Play, RotateCw, Square, Trash2, Unlock } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import {
  downloadBlob,
  formatBytes,
  loadImageElement,
  readFileAsDataURL,
  stripExtension
} from '../../utils/fileHelpers';

// 1. PRO 3-COLUMN PHOTO EDITOR STUDIO
const PHOTO_PRESETS: Record<string, { b: number; c: number; s: number; g: number; sep: number; hue: number; vig: number }> = {
  Original: { b: 100, c: 100, s: 100, g: 0, sep: 0, hue: 0, vig: 0 },
  Vivid: { b: 106, c: 118, s: 138, g: 0, sep: 0, hue: 0, vig: 12 },
  'Noir B&W': { b: 102, c: 126, s: 0, g: 100, sep: 0, hue: 0, vig: 35 },
  Vintage: { b: 104, c: 94, s: 82, g: 0, sep: 42, hue: -6, vig: 30 },
  Cinematic: { b: 96, c: 122, s: 92, g: 0, sep: 12, hue: -10, vig: 40 },
  Warm: { b: 105, c: 104, s: 114, g: 0, sep: 22, hue: -8, vig: 10 },
  Cool: { b: 102, c: 108, s: 96, g: 0, sep: 0, hue: 14, vig: 14 }
};

export function ProPhotoEditorStudio() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [b, setB] = useState(100);
  const [c, setC] = useState(100);
  const [s, setS] = useState(100);
  const [g, setG] = useState(0);
  const [sep, setSep] = useState(0);
  const [hue, setHue] = useState(0);
  const [blur, setBlur] = useState(0);
  const [vig, setVig] = useState(0);
  const [rot, setRot] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<'free' | '1:1' | '16:9' | '4:3' | '4:5'>('free');
  const [overlayText, setOverlayText] = useState('');
  const [outFmt, setOutFmt] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [outQuality, setOutQuality] = useState(0.92);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const load = async (f: File) => {
    setFile(f);
    const u = await readFileAsDataURL(f);
    const img = await loadImageElement(u);
    setDims({ w: img.naturalWidth, h: img.naturalHeight });
    setSrcUrl(u);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void load(staged);
  }, [consumeStagedFile]);

  const applyPreset = (name: string) => {
    const p = PHOTO_PRESETS[name];
    if (!p) return;
    setB(p.b); setC(p.c); setS(p.s); setG(p.g); setSep(p.sep); setHue(p.hue); setVig(p.vig); setBlur(0);
  };

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const swap = rot % 180 !== 0;
      const rw = swap ? img.naturalHeight : img.naturalWidth;
      const rh = swap ? img.naturalWidth : img.naturalHeight;

      const tmp = document.createElement('canvas');
      tmp.width = rw; tmp.height = rh;
      const tctx = tmp.getContext('2d')!;
      tctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${g}%) sepia(${sep}%) hue-rotate(${hue}deg) blur(${blur}px)`;
      tctx.translate(rw / 2, rh / 2);
      tctx.rotate((rot * Math.PI) / 180);
      tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      tctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

      let cw = rw, ch = rh;
      if (aspect !== 'free') {
        const [aw, ah] = aspect.split(':').map(Number);
        const r = aw / ah;
        if (rw / rh > r) cw = Math.round(rh * r);
        else ch = Math.round(rw / r);
      }
      const out = canvasRef.current!;
      out.width = cw; out.height = ch;
      const ctx = out.getContext('2d')!;
      ctx.drawImage(tmp, Math.floor((rw - cw) / 2), Math.floor((rh - ch) / 2), cw, ch, 0, 0, cw, ch);

      if (vig > 0) {
        const gr = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.25, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
        gr.addColorStop(0, 'rgba(0,0,0,0)');
        gr.addColorStop(1, `rgba(0,0,0,${(vig / 100).toFixed(2)})`);
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, cw, ch);
      }

      if (overlayText.trim()) {
        const px = Math.max(20, Math.round(cw * 0.05));
        ctx.font = `700 ${px}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.lineWidth = Math.max(3, px * 0.08);
        ctx.strokeText(overlayText, cw / 2, ch - px * 0.9);
        ctx.fillText(overlayText, cw / 2, ch - px * 0.9);
      }
    })();
  }, [srcUrl, b, c, s, g, sep, hue, blur, vig, rot, flipH, flipV, aspect, overlayText]);

  const exportPhoto = () => {
    if (!canvasRef.current || !file) return;
    const ext = outFmt === 'image/png' ? 'png' : outFmt === 'image/webp' ? 'webp' : 'jpg';
    canvasRef.current.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `${stripExtension(file.name)}-edited.${ext}`);
        showToast(`Exported edited ${ext.toUpperCase()}`);
      }
    }, outFmt, outQuality);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {!srcUrl ? (
        <FileDrop accept="image/*" label="Drop a photo to open in the full Photo Editor Studio" sublabel="Crop, rotate, flip, color grade, filter presets, vignette, annotate & export PNG/JPG/WebP" onFiles={(l) => l[0] && void load(l[0])} />
      ) : (
        <div className="invoice-studio-grid">
          {/* LEFT: PRESETS & TRANSFORM */}
          <div className="invoice-col">
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <span className="field-label">Filter Presets</span>
              <div className="toolbar-row">
                {Object.keys(PHOTO_PRESETS).map((name) => (
                  <button key={name} type="button" className="btn btn-secondary btn-sm" onClick={() => applyPreset(name)}>{name}</button>
                ))}
              </div>
            </div>
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <span className="field-label">Crop &amp; Transform</span>
              <select className="sxi-select" value={aspect} onChange={(e) => setAspect(e.target.value as typeof aspect)}>
                <option value="free">Aspect: Original</option>
                <option value="1:1">1:1 Square</option>
                <option value="16:9">16:9 Widescreen</option>
                <option value="4:3">4:3 Standard</option>
                <option value="4:5">4:5 Portrait</option>
              </select>
              <div className="toolbar-row">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRot((r) => (r + 90) % 360)}><RotateCw size={12} /> {rot}°</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFlipH((v) => !v)}>Flip H</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFlipV((v) => !v)}>Flip V</button>
              </div>
              <input className="sxi-input" value={overlayText} onChange={(e) => setOverlayText(e.target.value)} placeholder="Optional caption / watermark…" />
            </div>
            <FileDrop accept="image/*" label="Replace Photo" onFiles={(l) => l[0] && void load(l[0])} />
          </div>

          {/* CENTER: LIVE CANVAS */}
          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 420, gap: '0.6rem' }}>
            <div className="field-label" style={{ width: '100%' }}>
              <span>{file?.name}</span>
              <span>{dims.w} × {dims.h} px</span>
            </div>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 440, objectFit: 'contain', border: '1px solid var(--border)' }} />
          </div>

          {/* RIGHT: ADJUSTMENTS & EXPORT */}
          <div className="invoice-col">
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <span className="field-label">Color &amp; Tone</span>
              {[
                ['Brightness', b, setB, 20, 200, '%'],
                ['Contrast', c, setC, 20, 200, '%'],
                ['Saturation', s, setS, 0, 240, '%'],
                ['Hue Shift', hue, setHue, -180, 180, '°'],
                ['Grayscale', g, setG, 0, 100, '%'],
                ['Sepia', sep, setSep, 0, 100, '%'],
                ['Blur', blur, setBlur, 0, 14, 'px'],
                ['Vignette', vig, setVig, 0, 90, '%']
              ].map(([lbl, v, set, mn, mx, u]) => (
                <div key={lbl as string} className="field-group">
                  <label className="field-label"><span>{lbl as string}</span><span>{v as number}{u as string}</span></label>
                  <input type="range" className="sxi-range" min={mn as number} max={mx as number} value={v as number} onChange={(e) => (set as (n: number) => void)(Number(e.target.value))} />
                </div>
              ))}
            </div>
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <span className="field-label">Export</span>
              <select className="sxi-select" value={outFmt} onChange={(e) => setOutFmt(e.target.value as typeof outFmt)}>
                <option value="image/png">PNG (Lossless)</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
              <div className="field-group">
                <label className="field-label"><span>Quality</span><span>{Math.round(outQuality * 100)}%</span></label>
                <input type="range" className="sxi-range" min={0.4} max={1} step={0.02} value={outQuality} onChange={(e) => setOutQuality(Number(e.target.value))} />
              </div>
              <button type="button" className="btn btn-primary" onClick={exportPhoto}><Download size={14} /> Download Edited Image</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 2. DEDICATED EXACT-PIXEL & PERCENTAGE IMAGE RESIZER (SINGLE + BATCH ZIP)
export function ImageResizerStudio({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [items, setItems] = useState<{ file: File; preview: string; nw: number; nh: number }[]>([]);
  const [origW, setOrigW] = useState(1920);
  const [origH, setOrigH] = useState(1080);
  const [w, setW] = useState(1280);
  const [h, setH] = useState(720);
  const [pct, setPct] = useState(100);
  const [lockRatio, setLockRatio] = useState(true);
  const [mode, setMode] = useState<'px' | 'pct'>('px');
  const [busy, setBusy] = useState(false);

  const loadFiles = async (added: File[]) => {
    const built = await Promise.all(
      added.map(async (file) => {
        const preview = await readFileAsDataURL(file);
        const img = await loadImageElement(preview);
        return { file, preview, nw: img.naturalWidth, nh: img.naturalHeight };
      })
    );
    setItems((p) => [...p, ...built]);
    if (built[0]) {
      setOrigW(built[0].nw); setOrigH(built[0].nh);
      setW(built[0].nw); setH(built[0].nh);
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void loadFiles([staged]);
  }, [consumeStagedFile]);

  const setWidthLocked = (nw: number) => {
    setW(nw);
    if (lockRatio && origW > 0) setH(Math.max(1, Math.round((nw / origW) * origH)));
  };

  const setHeightLocked = (nh: number) => {
    setH(nh);
    if (lockRatio && origH > 0) setW(Math.max(1, Math.round((nh / origH) * origW)));
  };

  const runResize = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      let single: Blob | null = null;
      let singleName = '';
      for (const { file: f, preview } of items) {
        const img = await loadImageElement(preview);
        const tw = mode === 'pct' ? Math.max(1, Math.round((img.naturalWidth * pct) / 100)) : Math.max(1, w);
        const th = mode === 'pct' ? Math.max(1, Math.round((img.naturalHeight * pct) / 100)) : Math.max(1, h);
        const c = document.createElement('canvas');
        c.width = tw; c.height = th;
        c.getContext('2d')!.drawImage(img, 0, 0, tw, th);
        const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
        const name = `${stripExtension(f.name)}-${tw}x${th}.png`;
        if (items.length === 1) { single = blob; singleName = name; }
        else zip.file(name, blob);
      }
      if (single) downloadBlob(single, singleName);
      else downloadBlob(await zip.generateAsync({ type: 'blob' }), `${tool.id}-resized.zip`);
      showToast(`Resized ${items.length} image(s)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" multiple label="Drop one or many images to resize by exact pixels or percentage" onFiles={(a) => void loadFiles(a)} />
      <div className="toolbar-between">
        <div className="toolbar-row">
          <button type="button" className={`tab-btn ${mode === 'px' ? 'is-active' : ''}`} onClick={() => setMode('px')}>Exact Pixels (W × H)</button>
          <button type="button" className={`tab-btn ${mode === 'pct' ? 'is-active' : ''}`} onClick={() => setMode('pct')}>Scale Percentage (%)</button>
        </div>
        <div className="toolbar-row">
          {[[1920, 1080], [1280, 720], [1080, 1080], [800, 600]].map(([pw, ph]) => (
            <button key={`${pw}x${ph}`} type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode('px'); setLockRatio(false); setW(pw); setH(ph); }}>
              {pw}×{ph}
            </button>
          ))}
        </div>
      </div>
      {mode === 'px' ? (
        <div className="panel-grid-3" style={{ alignItems: 'end' }}>
          <div className="field-group"><label className="field-label">Width (px)</label><input type="number" className="sxi-input mono" value={w} onChange={(e) => setWidthLocked(Math.max(1, Number(e.target.value)))} /></div>
          <div className="field-group"><label className="field-label">Height (px)</label><input type="number" className="sxi-input mono" value={h} onChange={(e) => setHeightLocked(Math.max(1, Number(e.target.value)))} /></div>
          <button type="button" className="btn btn-secondary" onClick={() => setLockRatio((v) => !v)}>
            {lockRatio ? <><Lock size={13} /> Aspect Locked</> : <><Unlock size={13} /> Aspect Free</>}
          </button>
        </div>
      ) : (
        <div className="field-group">
          <label className="field-label"><span>Scale Factor</span><span>{pct}%</span></label>
          <input type="range" className="sxi-range" min={10} max={300} step={5} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
        </div>
      )}
      {items.length > 0 && (
        <>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <img src={items[0].preview} alt={items[0].file.name} style={{ maxWidth: '100%', maxHeight: 260, objectFit: 'contain', border: '1px solid var(--border)' }} />
          </div>
          <div className="file-list">
            {items.map((it, i) => (
              <div key={i} className="file-row">
                <div className="file-row-info">
                  <img src={it.preview} alt={it.file.name} style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 2, border: '1px solid var(--border)', flexShrink: 0 }} />
                  <span className="file-row-name">{it.file.name}</span>
                  <span className="file-row-meta">{it.nw}×{it.nh} · {formatBytes(it.file.size)}</span>
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(items.filter((_, idx) => idx !== i))}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={runResize}><Download size={14} /> {busy ? 'Resizing…' : `Resize ${items.length} Image(s)`}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setItems([])}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

// 3. MULTI-FRAME ANIMATED GIF / WEBM LOOP MAKER
export function AnimatedLoopMakerStudio() {
  const { showToast } = useApp();
  const [frames, setFrames] = useState<{ name: string; url: string }[]>([]);
  const [fps, setFps] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [frameIdx, setFrameIdx] = useState(0);
  const [busy, setBusy] = useState(false);

  const addFrames = async (added: File[]) => {
    const items = await Promise.all(added.map(async (f) => ({ name: f.name, url: await readFileAsDataURL(f) })));
    setFrames((p) => [...p, ...items]);
  };

  useEffect(() => {
    if (!playing || frames.length < 2) return;
    const iv = window.setInterval(() => setFrameIdx((i) => (i + 1) % frames.length), Math.round(1000 / Math.max(1, fps)));
    return () => window.clearInterval(iv);
  }, [playing, frames.length, fps]);

  const move = (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= frames.length) return;
    const c = [...frames];
    [c[idx], c[t]] = [c[t], c[idx]];
    setFrames(c);
  };

  const exportLoopWebm = async () => {
    if (frames.length < 2) return;
    setBusy(true);
    try {
      const imgs = await Promise.all(frames.map((f) => loadImageElement(f.url)));
      const w = imgs[0].naturalWidth, h = imgs[0].naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      const stream = canvas.captureStream(30);
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<Blob>((r) => { mr.onstop = () => r(new Blob(chunks, { type: 'video/webm' })); });
      mr.start();
      const delay = Math.round(1000 / Math.max(1, fps));
      for (let loop = 0; loop < 2; loop++) {
        for (const img of imgs) {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          await new Promise((r) => setTimeout(r, delay));
        }
      }
      mr.stop();
      downloadBlob(await done, 'projectx-animation.webm');
      showToast('Exported animated WebM loop');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" multiple label="Drop 2 or more images to build an animated loop" onFiles={(a) => void addFrames(a)} />
      {frames.length > 0 && (
        <>
          <div className="panel-grid-2">
            <div className="panel-box" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
              <img src={frames[frameIdx % frames.length].url} alt="Animation preview" style={{ maxWidth: '100%', maxHeight: 300, border: '1px solid var(--border)' }} />
              <div className="toolbar-row">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlaying((p) => !p)}>
                  {playing ? <><Square size={12} /> Pause</> : <><Play size={12} /> Play</>}
                </button>
                <span className="mono" style={{ fontSize: '0.74rem' }}>Frame {(frameIdx % frames.length) + 1}/{frames.length}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="field-group">
                <label className="field-label"><span>Speed (FPS)</span><span>{fps} fps ({Math.round(1000 / fps)} ms/frame)</span></label>
                <input type="range" className="sxi-range" min={1} max={24} value={fps} onChange={(e) => setFps(Number(e.target.value))} />
              </div>
              <div className="file-list" style={{ maxHeight: 200, overflowY: 'auto' }}>
                {frames.map((fr, i) => (
                  <div key={i} className="file-row">
                    <span className="file-row-name">#{i + 1} {fr.name}</span>
                    <div className="toolbar-row">
                      <button type="button" className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={11} /></button>
                      <button type="button" className="btn btn-ghost btn-sm" disabled={i === frames.length - 1} onClick={() => move(i, 1)}><ArrowDown size={11} /></button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setFrames(frames.filter((_, idx) => idx !== i))}><Trash2 size={11} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-primary" disabled={frames.length < 2 || busy} onClick={exportLoopWebm}>
                <Download size={14} /> {busy ? 'Recording Loop…' : 'Export Animated Loop (.WebM)'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
