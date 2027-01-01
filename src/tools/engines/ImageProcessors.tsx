import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, RotateCw, Trash2 } from 'lucide-react';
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

// 1. CHROMA-KEY / WHITE-BG / GREEN-SCREEN / SIGNATURE BACKGROUND REMOVER
export function ImageBgRemover({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, addRecentFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [keyColor, setKeyColor] = useState(tool.id === 'green-screen-remover' ? '#00ff00' : '#ffffff');
  const [tolerance, setTolerance] = useState(tool.id === 'signature-extractor' ? 95 : 58);
  const [reInk, setReInk] = useState(tool.id === 'signature-extractor');
  const [inkColor, setInkColor] = useState('#09090b');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadFile = async (f: File) => {
    setFile(f);
    addRecentFile(f);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void loadFile(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const canvas = canvasRef.current!;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;

      const kr = parseInt(keyColor.slice(1, 3), 16);
      const kg = parseInt(keyColor.slice(3, 5), 16);
      const kb = parseInt(keyColor.slice(5, 7), 16);
      const ir = parseInt(inkColor.slice(1, 3), 16);
      const ig = parseInt(inkColor.slice(3, 5), 16);
      const ib = parseInt(inkColor.slice(5, 7), 16);
      const thresh = tolerance * 2.2;

      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.sqrt(
          Math.pow(d[i] - kr, 2) + Math.pow(d[i + 1] - kg, 2) + Math.pow(d[i + 2] - kb, 2)
        );
        if (dist < thresh) {
          d[i + 3] = 0;
        } else if (dist < thresh + 28) {
          d[i + 3] = Math.round(((dist - thresh) / 28) * d[i + 3]);
        } else if (reInk) {
          d[i] = ir;
          d[i + 1] = ig;
          d[i + 2] = ib;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    })();
  }, [srcUrl, keyColor, tolerance, reInk, inkColor]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop
        accept="image/*"
        label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop an image for ${tool.name}`}
        sublabel="Chroma-key & luminance transparency · Exports transparent PNG locally"
        onFiles={(l) => l[0] && void loadFile(l[0])}
      />
      {srcUrl && (
        <>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label">Background Color to Remove</label>
              <div className="toolbar-row">
                <input type="color" value={keyColor} onChange={(e) => setKeyColor(e.target.value)} style={{ width: 42, height: 34 }} />
                <input className="sxi-input mono" value={keyColor} onChange={(e) => setKeyColor(e.target.value)} />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label"><span>Tolerance</span><span>{tolerance}</span></label>
              <input type="range" className="sxi-range" min={5} max={180} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} />
            </div>
            <div className="field-group">
              <label className="field-label">Signature / Foreground Re-Ink</label>
              <div className="toolbar-row">
                <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                  <input type="checkbox" checked={reInk} onChange={(e) => setReInk(e.target.checked)} /> Solid Ink
                </label>
                {reInk && <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} style={{ width: 34, height: 28 }} />}
              </div>
            </div>
          </div>
          <div
            className="panel-box"
            style={{
              textAlign: 'center',
              backgroundImage: 'repeating-conic-gradient(rgba(128,128,128,0.18) 0% 25%, transparent 0% 50%)',
              backgroundSize: '18px 18px'
            }}
          >
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }} />
          </div>
          <div className="toolbar-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                canvasRef.current?.toBlob((b) => {
                  if (b && file) {
                    downloadBlob(b, `${stripExtension(file.name)}-transparent.png`);
                    showToast('Exported transparent PNG');
                  }
                }, 'image/png');
              }}
            >
              <Download size={14} /> Download Transparent PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. BEFORE / AFTER IMAGE COMPARE SLIDER
export function ImageCompareEngine() {
  const [leftUrl, setLeftUrl] = useState('');
  const [rightUrl, setRightUrl] = useState('');
  const [split, setSplit] = useState(50);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <FileDrop accept="image/*" label={leftUrl ? 'Replace Before Image (Left)' : 'Drop Before Image (Left)'} onFiles={async (l) => l[0] && setLeftUrl(await readFileAsDataURL(l[0]))} />
        <FileDrop accept="image/*" label={rightUrl ? 'Replace After Image (Right)' : 'Drop After Image (Right)'} onFiles={async (l) => l[0] && setRightUrl(await readFileAsDataURL(l[0]))} />
      </div>
      {leftUrl && rightUrl && (
        <>
          <div className="field-group">
            <label className="field-label"><span>Comparison Curtain</span><span>{split}%</span></label>
            <input type="range" className="sxi-range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} />
          </div>
          <div className="panel-box" style={{ position: 'relative', overflow: 'hidden', maxHeight: 460 }}>
            <img src={rightUrl} alt="After" style={{ width: '100%', display: 'block', maxHeight: 440, objectFit: 'contain' }} />
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - split}% 0 0)` }}>
              <img src={leftUrl} alt="Before" style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }} />
            </div>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${split}%`, width: 2, background: '#2563eb', pointerEvents: 'none' }} />
          </div>
        </>
      )}
    </div>
  );
}

// 3. IMAGE STITCHER / COMBINE / CONTACT SHEET / SPRITE SHEET
export function ImageCombineEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<'vertical' | 'horizontal' | 'grid'>(
    tool.id.includes('horizontal') ? 'horizontal' : tool.id.includes('contact') || tool.id.includes('sprite') ? 'grid' : 'vertical'
  );
  const [cols, setCols] = useState(3);
  const [gap, setGap] = useState(8);
  const [bg, setBg] = useState('#09090b');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cssMap, setCssMap] = useState('');

  useEffect(() => {
    if (!files.length || !canvasRef.current) return;
    let cancelled = false;
    (async () => {
      const imgs = await Promise.all(files.map(async (f) => loadImageElement(await readFileAsDataURL(f))));
      if (cancelled) return;
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;

      if (mode === 'vertical') {
        const w = Math.max(...imgs.map((i) => i.naturalWidth));
        const h = imgs.reduce((s, i) => s + i.naturalHeight, 0) + gap * (imgs.length - 1);
        canvas.width = w; canvas.height = h;
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        let y = 0;
        imgs.forEach((img) => { ctx.drawImage(img, Math.floor((w - img.naturalWidth) / 2), y); y += img.naturalHeight + gap; });
      } else if (mode === 'horizontal') {
        const w = imgs.reduce((s, i) => s + i.naturalWidth, 0) + gap * (imgs.length - 1);
        const h = Math.max(...imgs.map((i) => i.naturalHeight));
        canvas.width = w; canvas.height = h;
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        let x = 0;
        imgs.forEach((img) => { ctx.drawImage(img, x, Math.floor((h - img.naturalHeight) / 2)); x += img.naturalWidth + gap; });
      } else {
        const cw = Math.max(...imgs.map((i) => i.naturalWidth));
        const ch = Math.max(...imgs.map((i) => i.naturalHeight));
        const rows = Math.ceil(imgs.length / cols);
        canvas.width = cols * cw + (cols - 1) * gap;
        canvas.height = rows * ch + (rows - 1) * gap;
        ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
        const cssLines: string[] = [];
        imgs.forEach((img, idx) => {
          const r = Math.floor(idx / cols), c = idx % cols;
          const x = c * (cw + gap), y = r * (ch + gap);
          ctx.drawImage(img, x, y, img.naturalWidth, img.naturalHeight);
          cssLines.push(`.sprite-${idx + 1} { width: ${img.naturalWidth}px; height: ${img.naturalHeight}px; background-position: -${x}px -${y}px; }`);
        });
        setCssMap(cssLines.join('\n'));
      }
    })();
    return () => { cancelled = true; };
  }, [files, mode, cols, gap, bg]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" multiple label="Drop 2 or more images to stitch or build a contact / sprite sheet" onFiles={(a) => setFiles((p) => [...p, ...a])} />
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Layout</label>
          <select className="sxi-select" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
            <option value="vertical">Vertical Stitch</option>
            <option value="horizontal">Horizontal Stitch</option>
            <option value="grid">Grid Contact / Sprite Sheet</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label"><span>Spacing Gap</span><span>{gap}px</span></label>
          <input type="range" className="sxi-range" min={0} max={48} value={gap} onChange={(e) => setGap(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label">{mode === 'grid' ? `Columns (${cols})` : 'Background Fill'}</label>
          {mode === 'grid' ? (
            <input type="range" className="sxi-range" min={1} max={8} value={cols} onChange={(e) => setCols(Number(e.target.value))} />
          ) : (
            <input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={bg} onChange={(e) => setBg(e.target.value)} />
          )}
        </div>
      </div>
      {files.length > 0 && (
        <>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 380, border: '1px solid var(--border)' }} />
          </div>
          {mode === 'grid' && cssMap && tool.id.includes('sprite') && (
            <textarea className="sxi-textarea" style={{ minHeight: 100 }} readOnly value={cssMap} />
          )}
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" onClick={() => canvasRef.current?.toBlob((b) => { if (b) { downloadBlob(b, `${tool.id}.png`); showToast('Downloaded stitched PNG'); } })}>
              <Download size={14} /> Download Stitched PNG
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setFiles([])}><Trash2 size={13} /> Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

// 4. TRUE BINARY .ICO + MULTI-SIZE FAVICON / APP ICON PACK ZIP
function buildIcoFromPng(pngBytes: Uint8Array, size: number): Blob {
  const header = new ArrayBuffer(22);
  const view = new DataView(header);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = ICO
  view.setUint16(4, 1, true); // count = 1 image
  view.setUint8(6, size >= 256 ? 0 : size);
  view.setUint8(7, size >= 256 ? 0 : size);
  view.setUint8(8, 0);
  view.setUint8(9, 0);
  view.setUint16(10, 1, true);
  view.setUint16(12, 32, true);
  view.setUint32(14, pngBytes.byteLength, true);
  view.setUint32(18, 22, true);
  return new Blob([header, pngBytes as BlobPart], { type: 'image/x-icon' });
}

export function ImageFaviconIcoEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async (f: File) => {
    setFile(f);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void load(staged);
  }, [consumeStagedFile]);

  const renderSizePng = async (img: HTMLImageElement, sz: number): Promise<Uint8Array> => {
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    c.getContext('2d')!.drawImage(img, 0, 0, sz, sz);
    const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  };

  const downloadIco = async () => {
    if (!srcUrl) return;
    setBusy(true);
    try {
      const img = await loadImageElement(srcUrl);
      const png = await renderSizePng(img, 64);
      downloadBlob(buildIcoFromPng(png, 64), 'favicon.ico');
      showToast('Generated binary favicon.ico');
    } finally {
      setBusy(false);
    }
  };

  const downloadPack = async () => {
    if (!srcUrl) return;
    setBusy(true);
    try {
      const img = await loadImageElement(srcUrl);
      const zip = new JSZip();
      const sizes = [16, 32, 48, 64, 128, 180, 192, 512];
      for (const sz of sizes) {
        const png = await renderSizePng(img, sz);
        zip.file(`icon-${sz}x${sz}.png`, png);
        if (sz === 32) zip.file('favicon.ico', buildIcoFromPng(png, 32));
      }
      zip.file(
        'html-head-tags.html',
        `<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="apple-touch-icon" href="/icon-180x180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="/icon-192x192.png">\n`
      );
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${tool.id}-pack.zip`);
      showToast('Exported 8-size icon pack + favicon.ico ZIP');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : 'Drop a square logo or image to build favicon.ico & icon pack'} onFiles={(l) => l[0] && void load(l[0])} />
      {srcUrl && (
        <>
          <div className="panel-box toolbar-row" style={{ justifyContent: 'center', gap: '1.5rem' }}>
            {[16, 32, 64, 128].map((sz) => (
              <div key={sz} style={{ textAlign: 'center' }}>
                <img src={srcUrl} alt={`${sz}px`} style={{ width: sz, height: sz, objectFit: 'cover', border: '1px solid var(--border)' }} />
                <div className="mono" style={{ fontSize: '0.68rem', marginTop: 4 }}>{sz}px</div>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={downloadIco}><Download size={14} /> Download favicon.ico</button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={downloadPack}><Download size={14} /> Download Full Icon Pack ZIP (16–512px)</button>
          </div>
        </>
      )}
    </div>
  );
}

// 5. PIXEL SHADER SUITE (Duotone, Halftone, Emboss, Edge Detect, Sketch, Posterize, Threshold, Solarize, Vignette, Film Grain, Watermark, Color Blindness)
export function ImagePixelShaderEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [mode, setMode] = useState<string>(tool.id);
  const [intensity, setIntensity] = useState(50);
  const [c1, setC1] = useState('#09090b');
  const [c2, setC2] = useState('#2563eb');
  const [wmText, setWmText] = useState('PROJECT X');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const load = async (f: File) => {
    setFile(f);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void load(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const canvas = canvasRef.current!;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      if (mode === 'image-watermark') {
        ctx.save();
        ctx.globalAlpha = Math.max(0.08, intensity / 100);
        ctx.fillStyle = '#ffffff';
        const px = Math.max(24, Math.round(canvas.width * 0.065));
        ctx.font = `700 ${px}px Inter, sans-serif`;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-0.45);
        ctx.textAlign = 'center';
        ctx.fillText(wmText, 0, 0);
        ctx.restore();
        return;
      }

      if (mode === 'vignette-effect') {
        const g = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.width * 0.2, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.7);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, `rgba(0,0,0,${(intensity / 100).toFixed(2)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = id.data;
      const r1 = parseInt(c1.slice(1, 3), 16), g1 = parseInt(c1.slice(3, 5), 16), b1 = parseInt(c1.slice(5, 7), 16);
      const r2 = parseInt(c2.slice(1, 3), 16), g2 = parseInt(c2.slice(3, 5), 16), b2 = parseInt(c2.slice(5, 7), 16);

      if (mode === 'emboss-image' || mode === 'edge-detection' || mode === 'sharpen-image' || mode === 'photo-to-sketch') {
        const w = canvas.width, h = canvas.height;
        const src = new Uint8ClampedArray(d);
        const kernel =
          mode === 'emboss-image' ? [-2, -1, 0, -1, 1, 1, 0, 1, 2]
          : mode === 'sharpen-image' ? [0, -1, 0, -1, 5, -1, 0, -1, 0]
          : [-1, -1, -1, -1, 8, -1, -1, -1, -1];
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            let sr = 0, sg = 0, sb = 0, ki = 0;
            for (let ky = -1; ky <= 1; ky++) {
              for (let kx = -1; kx <= 1; kx++) {
                const idx = ((y + ky) * w + (x + kx)) * 4;
                const kv = kernel[ki++];
                sr += src[idx] * kv; sg += src[idx + 1] * kv; sb += src[idx + 2] * kv;
              }
            }
            const outIdx = (y * w + x) * 4;
            if (mode === 'photo-to-sketch') {
              const v = 255 - Math.min(255, Math.max(0, (sr + sg + sb) / 3));
              d[outIdx] = d[outIdx + 1] = d[outIdx + 2] = v;
            } else {
              d[outIdx] = Math.min(255, Math.max(0, sr));
              d[outIdx + 1] = Math.min(255, Math.max(0, sg));
              d[outIdx + 2] = Math.min(255, Math.max(0, sb));
            }
          }
        }
        ctx.putImageData(id, 0, 0);
        return;
      }

      const levels = Math.max(2, Math.round(12 - (intensity / 100) * 10));
      const thresh = Math.round((intensity / 100) * 255);
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (mode === 'grayscale-image') {
          d[i] = d[i + 1] = d[i + 2] = lum;
        } else if (mode === 'sepia-filter') {
          d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        } else if (mode === 'invert-image') {
          d[i] = 255 - r; d[i + 1] = 255 - g; d[i + 2] = 255 - b;
        } else if (mode === 'duotone-generator' || mode === 'colorize-image') {
          const t = lum / 255;
          d[i] = r1 + (r2 - r1) * t; d[i + 1] = g1 + (g2 - g1) * t; d[i + 2] = b1 + (b2 - b1) * t;
        } else if (mode === 'posterize-image') {
          const step = 255 / (levels - 1);
          d[i] = Math.round(r / step) * step; d[i + 1] = Math.round(g / step) * step; d[i + 2] = Math.round(b / step) * step;
        } else if (mode === 'threshold-image' || mode === 'halftone-generator') {
          const v = lum >= thresh ? 255 : 0;
          d[i] = d[i + 1] = d[i + 2] = v;
        } else if (mode === 'solarize-image') {
          d[i] = r > thresh ? 255 - r : r; d[i + 1] = g > thresh ? 255 - g : g; d[i + 2] = b > thresh ? 255 - b : b;
        } else if (mode === 'film-grain') {
          const n = (Math.random() - 0.5) * intensity * 1.4;
          d[i] = Math.min(255, Math.max(0, r + n)); d[i + 1] = Math.min(255, Math.max(0, g + n)); d[i + 2] = Math.min(255, Math.max(0, b + n));
        } else if (mode === 'image-color-blindness') {
          // Deuteranopia matrix
          d[i] = Math.min(255, 0.625 * r + 0.375 * g);
          d[i + 1] = Math.min(255, 0.7 * r + 0.3 * g);
          d[i + 2] = Math.min(255, 0.3 * g + 0.7 * b);
        }
      }
      ctx.putImageData(id, 0, 0);
    })();
  }, [srcUrl, mode, intensity, c1, c2, wmText]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : `Drop an image for ${tool.name}`} onFiles={(l) => l[0] && void load(l[0])} />
      {srcUrl && (
        <>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label">Pixel Effect Mode</label>
              <select className="sxi-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="grayscale-image">Grayscale</option>
                <option value="sepia-filter">Sepia</option>
                <option value="invert-image">Invert Colors</option>
                <option value="duotone-generator">Duotone Gradient Map</option>
                <option value="posterize-image">Posterize</option>
                <option value="threshold-image">B&amp;W Threshold</option>
                <option value="solarize-image">Solarize</option>
                <option value="emboss-image">Emboss 3×3 Kernel</option>
                <option value="edge-detection">Edge Detection</option>
                <option value="photo-to-sketch">Photo to Sketch</option>
                <option value="sharpen-image">Sharpen Kernel</option>
                <option value="vignette-effect">Vignette</option>
                <option value="film-grain">Film Grain</option>
                <option value="image-color-blindness">Color Blindness Sim</option>
                <option value="image-watermark">Text Watermark</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label"><span>Intensity / Threshold</span><span>{intensity}%</span></label>
              <input type="range" className="sxi-range" min={5} max={100} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} />
            </div>
            {mode === 'image-watermark' ? (
              <div className="field-group"><label className="field-label">Watermark Text</label><input className="sxi-input" value={wmText} onChange={(e) => setWmText(e.target.value)} /></div>
            ) : (
              <div className="field-group">
                <label className="field-label">Duotone Colors</label>
                <div className="toolbar-row">
                  <input type="color" value={c1} onChange={(e) => setC1(e.target.value)} style={{ width: 40, height: 34 }} />
                  <input type="color" value={c2} onChange={(e) => setC2(e.target.value)} style={{ width: 40, height: 34 }} />
                </div>
              </div>
            )}
          </div>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain' }} />
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" onClick={() => canvasRef.current?.toBlob((b) => { if (b && file) { downloadBlob(b, `${stripExtension(file.name)}-${mode}.png`); showToast('Exported PNG'); } })}>
              <Download size={14} /> Download Processed PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 6. CIRCLE CROP / ROUNDED CORNERS / BORDER FRAME
export function ImageShapeEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [circle, setCircle] = useState(tool.id === 'circle-crop');
  const [radius, setRadius] = useState(tool.id === 'rounded-corners' ? 48 : 0);
  const [borderPx, setBorderPx] = useState(tool.id === 'image-border' ? 24 : 0);
  const [borderColor, setBorderColor] = useState('#ffffff');
  const [rot, setRot] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const load = async (f: File) => {
    setFile(f);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void load(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const canvas = canvasRef.current!;
      const size = circle ? Math.min(img.naturalWidth, img.naturalHeight) : 0;
      const w = circle ? size : img.naturalWidth;
      const h = circle ? size : img.naturalHeight;
      canvas.width = w + borderPx * 2;
      canvas.height = h + borderPx * 2;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (borderPx > 0 && !circle) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.save();
      ctx.beginPath();
      if (circle) {
        ctx.arc(canvas.width / 2, canvas.height / 2, w / 2, 0, Math.PI * 2);
      } else if (radius > 0) {
        ctx.roundRect(borderPx, borderPx, w, h, radius);
      } else {
        ctx.rect(borderPx, borderPx, w, h);
      }
      ctx.clip();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    })();
  }, [srcUrl, circle, radius, borderPx, borderColor, rot]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : `Drop an image for ${tool.name}`} onFiles={(l) => l[0] && void load(l[0])} />
      {srcUrl && (
        <>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label"><span>Corner Radius</span><span>{radius}px</span></label>
              <input type="range" className="sxi-range" min={0} max={240} value={radius} onChange={(e) => { setCircle(false); setRadius(Number(e.target.value)); }} />
            </div>
            <div className="field-group">
              <label className="field-label"><span>Border Padding</span><span>{borderPx}px</span></label>
              <input type="range" className="sxi-range" min={0} max={120} value={borderPx} onChange={(e) => setBorderPx(Number(e.target.value))} />
            </div>
            <div className="toolbar-row" style={{ alignItems: 'flex-end' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}><input type="checkbox" checked={circle} onChange={(e) => setCircle(e.target.checked)} /> Circle Mask</label>
              <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} style={{ width: 34, height: 30 }} />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRot((r) => (r + 90) % 360)}><RotateCw size={12} /> {rot}°</button>
            </div>
          </div>
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }} />
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" onClick={() => canvasRef.current?.toBlob((b) => { if (b && file) { downloadBlob(b, `${stripExtension(file.name)}-shaped.png`); showToast('Exported shaped PNG'); } })}>
              <Download size={14} /> Download PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}
