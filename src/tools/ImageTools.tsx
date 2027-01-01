import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import exifr from 'exifr';
import { Copy, Download, RotateCw, Trash2 } from 'lucide-react';
import { FileDrop } from '../components/FileDrop';
import { useApp } from '../context/AppContext';
import {
  copyToClipboard,
  downloadBlob,
  formatBytes,
  loadImageElement,
  readFileAsDataURL,
  stripExtension
} from '../utils/fileHelpers';

// 1. IMAGE COMPRESSOR & RESIZER
export function ImageCompressTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [maxW, setMaxW] = useState(1600);
  const [quality, setQuality] = useState(0.8);
  const [mime, setMime] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState('');

  const loadFile = async (f: File) => {
    const dataUrl = await readFileAsDataURL(f);
    const img = await loadImageElement(dataUrl);
    setFile(f);
    setSrcUrl(dataUrl);
    setNatW(img.naturalWidth);
    setNatH(img.naturalHeight);
    setMaxW(Math.min(1600, img.naturalWidth));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void loadFile(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!srcUrl || !natW) return;
    let cancelled = false;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const scale = Math.min(1, maxW / img.naturalWidth);
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, quality));
      if (!cancelled && blob) {
        setOutBlob(blob);
        setOutUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [srcUrl, natW, maxW, quality, mime]);

  const savedPct = file && outBlob ? Math.round((1 - outBlob.size / file.size) * 100) : 0;
  const ext = mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : 'png';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="image/*"
        label={file ? `${file.name} (${natW}×${natH})` : 'Drop an image to compress and resize'}
        sublabel="Live browser Canvas re-encoding · Instant byte savings preview"
        onFiles={(list) => list[0] && void loadFile(list[0])}
      />
      {file && (
        <>
          <div className="panel-grid-3">
            <div className="field-group">
              <label className="field-label">Format</label>
              <select className="sxi-select" value={mime} onChange={(e) => setMime(e.target.value as 'image/webp' | 'image/jpeg' | 'image/png')}>
                <option value="image/webp">WebP (Smallest)</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">
                <span>Max Width</span>
                <span>{maxW}px</span>
              </label>
              <input type="range" className="sxi-range" min={128} max={Math.max(128, natW)} value={maxW} onChange={(e) => setMaxW(Number(e.target.value))} />
            </div>
            <div className="field-group">
              <label className="field-label">
                <span>Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </label>
              <input type="range" className="sxi-range" min={0.1} max={1} step={0.02} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </div>
          </div>

          <div className="stat-strip">
            <div className="stat-cell">
              <div className="stat-cell-label">Original</div>
              <div className="stat-cell-value">{formatBytes(file.size)}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell-label">Compressed</div>
              <div className="stat-cell-value">{outBlob ? formatBytes(outBlob.size) : '…'}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell-label">Savings</div>
              <div className="stat-cell-value" style={{ color: savedPct >= 0 ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
                {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
              </div>
            </div>
          </div>

          {outUrl && (
            <div className="panel-box" style={{ textAlign: 'center' }}>
              <img src={outUrl} alt="Compressed preview" style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }} />
            </div>
          )}

          <div className="toolbar-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!outBlob}
              onClick={() => {
                if (outBlob) {
                  downloadBlob(outBlob, `${stripExtension(file.name)}-compressed.${ext}`);
                  showToast('Downloaded compressed image');
                }
              }}
            >
              <Download size={14} /> Download .{ext.toUpperCase()}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// 2. BATCH IMAGE CONVERTER
export function ImageConvertTool({ defaultTarget }: { defaultTarget?: 'image/webp' | 'image/png' | 'image/jpeg' } = {}) {
  const { consumeStagedFile, showToast } = useApp();
  const [items, setItems] = useState<{ file: File; preview: string; w: number; h: number }[]>([]);
  const [target, setTarget] = useState<'image/webp' | 'image/png' | 'image/jpeg'>(defaultTarget || 'image/webp');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (defaultTarget) setTarget(defaultTarget);
  }, [defaultTarget]);

  const addFiles = async (added: File[]) => {
    const built = await Promise.all(
      added.map(async (file) => {
        const preview = await readFileAsDataURL(file);
        try {
          const img = await loadImageElement(preview);
          return { file, preview, w: img.naturalWidth, h: img.naturalHeight };
        } catch {
          return { file, preview, w: 0, h: 0 };
        }
      })
    );
    setItems((prev) => [...prev, ...built]);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void addFiles([staged]);
  }, [consumeStagedFile]);

  const convertAll = async () => {
    if (!items.length) return;
    setBusy(true);
    try {
      const ext = target === 'image/webp' ? 'webp' : target === 'image/png' ? 'png' : 'jpg';
      const zip = new JSZip();
      let singleBlob: Blob | null = null;
      let singleName = '';

      for (const { file, preview } of items) {
        const img = await loadImageElement(preview);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        if (target === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), target, quality));
        const name = `${stripExtension(file.name)}.${ext}`;
        if (items.length === 1) {
          singleBlob = blob;
          singleName = name;
        } else {
          zip.file(name, blob);
        }
      }

      if (singleBlob) {
        downloadBlob(singleBlob, singleName);
      } else {
        const out = await zip.generateAsync({ type: 'blob' });
        downloadBlob(out, `projectx-converted-${ext}.zip`);
      }
      showToast(`Converted ${items.length} image(s) to ${ext.toUpperCase()}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="image/*"
        multiple
        label="Drop one or many images to convert"
        sublabel="Supports PNG, JPEG, WebP, GIF, BMP, SVG"
        onFiles={(added) => void addFiles(added)}
      />
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Convert To</label>
          <select className="sxi-select" value={target} onChange={(e) => setTarget(e.target.value as 'image/webp' | 'image/png' | 'image/jpeg')}>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPEG</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Quality</span>
            <span>{Math.round(quality * 100)}%</span>
          </label>
          <input type="range" className="sxi-range" min={0.4} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </div>
      </div>
      {items.length > 0 && (
        <>
          <div className="file-list">
            {items.map((it, i) => (
              <div key={`${it.file.name}-${i}`} className="file-row">
                <div className="file-row-info">
                  <img
                    src={it.preview}
                    alt={it.file.name}
                    style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 2, border: '1px solid var(--border)', flexShrink: 0 }}
                  />
                  <span className="file-row-name">{it.file.name}</span>
                  <span className="file-row-meta">{it.w ? `${it.w}×${it.h} · ` : ''}{formatBytes(it.file.size)}</span>
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={convertAll}>
              <Download size={14} /> {busy ? 'Converting…' : `Convert ${items.length} Image(s)`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setItems([])}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

// 3. CROP, ROTATE & FLIP
export function ImageCropRotateTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [rot, setRot] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<'free' | '1:1' | '9:16' | '16:9' | '4:3' | '4:5'>('free');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadFile = async (f: File) => {
    setFile(f);
    setSrcUrl(await readFileAsDataURL(f));
    setRot(0);
    setFlipH(false);
    setFlipV(false);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void loadFile(staged);
  }, [consumeStagedFile]);

  useEffect(() => {
    if (!srcUrl || !canvasRef.current) return;
    (async () => {
      const img = await loadImageElement(srcUrl);
      const swap = rot % 180 !== 0;
      const rw = swap ? img.naturalHeight : img.naturalWidth;
      const rh = swap ? img.naturalWidth : img.naturalHeight;

      const temp = document.createElement('canvas');
      temp.width = rw;
      temp.height = rh;
      const tctx = temp.getContext('2d')!;
      tctx.translate(rw / 2, rh / 2);
      tctx.rotate((rot * Math.PI) / 180);
      tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      tctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

      let cw = rw;
      let ch = rh;
      if (aspect !== 'free') {
        const [aw, ah] = aspect.split(':').map(Number);
        const ratio = aw / ah;
        if (rw / rh > ratio) {
          cw = Math.round(rh * ratio);
        } else {
          ch = Math.round(rw / ratio);
        }
      }
      const sx = Math.round(((rw - cw) * posX) / 100);
      const sy = Math.round(((rh - ch) * posY) / 100);

      const out = canvasRef.current!;
      out.width = cw;
      out.height = ch;
      out.getContext('2d')!.drawImage(temp, sx, sy, cw, ch, 0, 0, cw, ch);
    })();
  }, [srcUrl, rot, flipH, flipV, aspect, posX, posY]);

  const exportImg = () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `${stripExtension(file.name)}-edited.png`);
        showToast('Exported transformed PNG');
      }
    }, 'image/png');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="image/*"
        label={file ? file.name : 'Drop an image to crop, rotate, or flip'}
        onFiles={(list) => list[0] && void loadFile(list[0])}
      />
      {srcUrl && (
        <>
          <div className="toolbar-between">
            <div className="toolbar-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRot((r) => (r + 90) % 360)}>
                <RotateCw size={12} /> Rotate 90° ({rot}°)
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFlipH((v) => !v)}>
                Flip H {flipH ? '✓' : ''}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFlipV((v) => !v)}>
                Flip V {flipV ? '✓' : ''}
              </button>
              <select className="sxi-select" style={{ width: 'auto', height: 30, padding: '0 0.5rem' }} value={aspect} onChange={(e) => setAspect(e.target.value as typeof aspect)}>
                <option value="free">Aspect: Original</option>
                <option value="1:1">Crop 1:1</option>
                <option value="9:16">Crop 9:16</option>
                <option value="4:5">Crop 4:5</option>
                <option value="16:9">Crop 16:9</option>
                <option value="4:3">Crop 4:3</option>
              </select>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={exportImg}>
              <Download size={13} /> Download PNG
            </button>
          </div>
          {aspect !== 'free' && (
            <div className="panel-grid-2">
              <div className="field-group">
                <label className="field-label"><span>Horizontal Position</span><span>{posX}%</span></label>
                <input type="range" className="sxi-range" min={0} max={100} value={posX} onChange={(e) => setPosX(Number(e.target.value))} />
              </div>
              <div className="field-group">
                <label className="field-label"><span>Vertical Position</span><span>{posY}%</span></label>
                <input type="range" className="sxi-range" min={0} max={100} value={posY} onChange={(e) => setPosY(Number(e.target.value))} />
              </div>
            </div>
          )}
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 420, objectFit: 'contain' }} />
          </div>
        </>
      )}
    </div>
  );
}

// 4. IMAGE FILTERS & EFFECTS
export function ImageFiltersTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [hue, setHue] = useState(0);
  const [gamma, setGamma] = useState(1);
  const [blur, setBlur] = useState(0);
  const [pixelate, setPixelate] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadFile = async (f: File) => {
    setFile(f);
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
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${hue}deg) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;
      if (pixelate > 1) {
        const sw = Math.max(1, Math.floor(img.naturalWidth / pixelate));
        const sh = Math.max(1, Math.floor(img.naturalHeight / pixelate));
        const tmp = document.createElement('canvas');
        tmp.width = sw;
        tmp.height = sh;
        const tctx = tmp.getContext('2d')!;
        tctx.filter = ctx.filter;
        tctx.drawImage(img, 0, 0, sw, sh);
        ctx.filter = 'none';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(img, 0, 0);
      }
      if (Math.abs(gamma - 1) > 0.02) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        const inv = 1 / gamma;
        for (let i = 0; i < d.length; i += 4) {
          d[i] = Math.round(Math.pow(d[i] / 255, inv) * 255);
          d[i + 1] = Math.round(Math.pow(d[i + 1] / 255, inv) * 255);
          d[i + 2] = Math.round(Math.pow(d[i + 2] / 255, inv) * 255);
        }
        ctx.putImageData(imgData, 0, 0);
      }
    })();
  }, [srcUrl, brightness, contrast, saturate, hue, gamma, grayscale, sepia, blur, pixelate]);

  const reset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
    setHue(0);
    setGamma(1);
    setGrayscale(0);
    setSepia(0);
    setBlur(0);
    setPixelate(1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : 'Drop an image to apply live filters'} onFiles={(l) => l[0] && void loadFile(l[0])} />
      {srcUrl && (
        <div className="panel-grid-2">
          <div className="panel-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }} />
          </div>
          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              ['Brightness', brightness, setBrightness, 20, 200, 1, '%'],
              ['Contrast', contrast, setContrast, 20, 200, 1, '%'],
              ['Saturation', saturate, setSaturate, 0, 250, 1, '%'],
              ['Hue Shift', hue, setHue, 0, 360, 1, '°'],
              ['Gamma', gamma, setGamma, 0.3, 2.5, 0.05, 'γ'],
              ['Grayscale', grayscale, setGrayscale, 0, 100, 1, '%'],
              ['Sepia', sepia, setSepia, 0, 100, 1, '%'],
              ['Blur', blur, setBlur, 0, 16, 1, 'px'],
              ['Pixelate', pixelate, setPixelate, 1, 24, 1, '×']
            ].map(([label, val, setter, min, max, step, unit]) => (
              <div key={label as string} className="field-group">
                <label className="field-label">
                  <span>{label as string}</span>
                  <span>
                    {val as number}
                    {unit as string}
                  </span>
                </label>
                <input
                  type="range"
                  className="sxi-range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                />
              </div>
            ))}
            <div className="toolbar-row" style={{ marginTop: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  canvasRef.current?.toBlob((b) => {
                    if (b && file) {
                      downloadBlob(b, `${stripExtension(file.name)}-filtered.png`);
                      showToast('Saved filtered image');
                    }
                  });
                }}
              >
                <Download size={13} /> Save PNG
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 5. EXIF INSPECTOR, IMAGE DIMENSIONS & METADATA STRIPPER
export function ImageExifTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [gps, setGps] = useState<{ lat: number; lon: number } | null>(null);
  const [entries, setEntries] = useState<[string, string][]>([]);
  const [filterQ, setFilterQ] = useState('');
  const [note, setNote] = useState('');

  const inspect = async (f: File) => {
    setFile(f);
    setEntries([]);
    setNote('');
    setGps(null);
    setDims(null);

    try {
      const dataUrl = await readFileAsDataURL(f);
      setPreviewUrl(dataUrl);
      const img = await loadImageElement(dataUrl);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
    } catch {
      setPreviewUrl('');
    }

    try {
      const data = await exifr.parse(f, { gps: true });
      if (!data || Object.keys(data).length === 0) {
        setNote('No EXIF metadata detected in this image (clean or stripped).');
        return;
      }
      if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        setGps({ lat: data.latitude, lon: data.longitude });
      }
      const rows: [string, string][] = Object.entries(data)
        .filter(([, v]) => v !== undefined && v !== null)
        .slice(0, 120)
        .map(([k, v]) => [k, v instanceof Date ? v.toISOString() : typeof v === 'object' ? JSON.stringify(v) : String(v)]);
      setEntries(rows);
    } catch {
      setNote('No readable EXIF header found (PNG/WebP or already stripped).');
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void inspect(staged);
  }, [consumeStagedFile]);

  const stripExif = async () => {
    if (!file) return;
    const dataUrl = previewUrl || (await readFileAsDataURL(file));
    const img = await loadImageElement(dataUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    const outMime = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const ext = outMime === 'image/png' ? 'png' : outMime === 'image/webp' ? 'webp' : 'jpg';
    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `${stripExtension(file.name)}-clean.${ext}`);
        showToast('Stripped all EXIF & GPS metadata');
      }
    }, outMime, 0.94);
  };

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const aspectStr = dims && dims.w && dims.h ? `${dims.w / gcd(dims.w, dims.h)}:${dims.h / gcd(dims.w, dims.h)}` : '—';
  const mpStr = dims ? `${((dims.w * dims.h) / 1e6).toFixed(2)} MP` : '—';
  const filteredEntries = filterQ.trim()
    ? entries.filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(filterQ.trim().toLowerCase()))
    : entries;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop
        accept="image/*"
        label={file ? `${file.name} (${formatBytes(file.size)})` : 'Drop a photo to preview, inspect dimensions & EXIF/GPS, or strip metadata'}
        onFiles={(l) => l[0] && void inspect(l[0])}
      />
      {file && (
        <>
          <div className="panel-grid-2">
            {/* LIVE IMAGE PREVIEW */}
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.65rem', minHeight: 260 }}>
              {previewUrl ? (
                <img src={previewUrl} alt={file.name} style={{ maxWidth: '100%', maxHeight: 340, objectFit: 'contain', border: '1px solid var(--border)' }} />
              ) : (
                <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Preview unavailable for this format</span>
              )}
              <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {file.name} · {file.type || 'image'}
              </span>
            </div>

            {/* DIMENSIONS, FILE INFO & ACTIONS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="stat-strip">
                <div className="stat-cell"><div className="stat-cell-label">Dimensions</div><div className="stat-cell-value">{dims ? `${dims.w} × ${dims.h}` : '—'}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">Megapixels</div><div className="stat-cell-value">{mpStr}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">Aspect Ratio</div><div className="stat-cell-value">{aspectStr}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">File Size</div><div className="stat-cell-value">{formatBytes(file.size)}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">Format</div><div className="stat-cell-value">{(file.type || 'unknown').replace('image/', '').toUpperCase()}</div></div>
                <div className="stat-cell"><div className="stat-cell-label">EXIF Tags</div><div className="stat-cell-value">{entries.length}</div></div>
              </div>

              {gps && (
                <div className="sxi-alert is-error toolbar-between">
                  <span className="mono" style={{ fontSize: '0.76rem' }}>GPS Location Exposed: {gps.lat.toFixed(5)}, {gps.lon.toFixed(5)}</span>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${gps.lat}&mlon=${gps.lon}#map=14/${gps.lat}/${gps.lon}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    View Map
                  </a>
                </div>
              )}

              {note && <div className="sxi-alert is-ok">{note}</div>}

              <div className="toolbar-row">
                <button type="button" className="btn btn-primary" onClick={stripExif}>
                  <Download size={14} /> Strip All EXIF &amp; Download Clean Copy
                </button>
                {entries.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={async () => {
                      await copyToClipboard(JSON.stringify(Object.fromEntries(entries), null, 2));
                      showToast('Copied EXIF metadata JSON');
                    }}
                  >
                    <Copy size={13} /> Copy JSON
                  </button>
                )}
              </div>
            </div>
          </div>

          {entries.length > 0 && (
            <>
              <input
                className="sxi-input"
                placeholder="Filter EXIF tags (e.g. Make, Model, Exposure, ISO, GPS)…"
                value={filterQ}
                onChange={(e) => setFilterQ(e.target.value)}
              />
              <div className="sxi-table-wrap" style={{ maxHeight: 380, overflowY: 'auto' }}>
                <table className="sxi-table">
                  <thead>
                    <tr>
                      <th>EXIF Tag ({filteredEntries.length})</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map(([k, v]) => (
                      <tr key={k}>
                        <td className="mono" style={{ color: 'var(--text-main)' }}>{k}</td>
                        <td className="mono" style={{ wordBreak: 'break-all' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// 6. COLOR PALETTE EXTRACTOR
export function ImagePaletteTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState('');
  const [colors, setColors] = useState<string[]>([]);

  const extract = async (f: File) => {
    const url = await readFileAsDataURL(f);
    setSrcUrl(url);
    const img = await loadImageElement(url);
    const canvas = document.createElement('canvas');
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map<string, number>();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = Math.round(data[i] / 24) * 24;
      const g = Math.round(data[i + 1] / 24) * 24;
      const b = Math.round(data[i + 2] / 24) * 24;
      const hex = `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
      buckets.set(hex, (buckets.get(hex) || 0) + 1);
    }
    const top = Array.from(buckets.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([hex]) => hex);
    setColors(top);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void extract(staged);
  }, [consumeStagedFile]);

  const cssVars = colors.map((c, i) => `  --palette-${i + 1}: ${c};`).join('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept="image/*" label="Drop an image to extract its dominant color palette" onFiles={(l) => l[0] && void extract(l[0])} />
      {colors.length > 0 && (
        <div className="panel-grid-2">
          <div className="panel-box" style={{ textAlign: 'center' }}>
            <img src={srcUrl} alt="Source" style={{ maxWidth: '100%', maxHeight: 300, objectFit: 'contain' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
              {colors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className="file-row"
                  onClick={async () => {
                    await copyToClipboard(hex);
                    showToast(`Copied ${hex}`);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                    <span style={{ width: 22, height: 22, background: hex, border: '1px solid var(--border)', borderRadius: 2 }} />
                    <span className="mono" style={{ color: 'var(--text-main)' }}>{hex}</span>
                  </span>
                  <Copy size={12} style={{ color: 'var(--text-muted)' }} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await copyToClipboard(`:root {\n${cssVars}\n}`);
                showToast('Copied CSS variables');
              }}
            >
              <Copy size={13} /> Copy as CSS Variables
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 7. IMAGE GRID SPLITTER
export function ImageGridSplitTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState('');
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [tiles, setTiles] = useState<string[]>([]);

  const loadFile = async (f: File) => {
    setFile(f);
    setTiles([]);
    setSrcUrl(await readFileAsDataURL(f));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.type.startsWith('image/')) void loadFile(staged);
  }, [consumeStagedFile]);

  const splitGrid = async () => {
    if (!file || !srcUrl) return;
    const img = await loadImageElement(srcUrl);
    const tw = Math.floor(img.naturalWidth / cols);
    const th = Math.floor(img.naturalHeight / rows);
    const out: string[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        canvas.getContext('2d')!.drawImage(img, c * tw, r * th, tw, th, 0, 0, tw, th);
        out.push(canvas.toDataURL('image/png'));
      }
    }
    setTiles(out);
    showToast(`Sliced into ${out.length} tiles`);
  };

  const downloadZip = async () => {
    if (!tiles.length || !file) return;
    const zip = new JSZip();
    const base = stripExtension(file.name);
    tiles.forEach((dataUrl, i) => {
      zip.file(`${base}-tile-${String(i + 1).padStart(2, '0')}.png`, dataUrl.split(',')[1], { base64: true });
    });
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base}-${cols}x${rows}-grid.zip`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop accept="image/*" label={file ? file.name : 'Drop an image to slice into a tile grid'} onFiles={(l) => l[0] && void loadFile(l[0])} />
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">
            <span>Columns</span>
            <span>{cols}</span>
          </label>
          <input type="range" className="sxi-range" min={1} max={6} value={cols} onChange={(e) => setCols(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Rows</span>
            <span>{rows}</span>
          </label>
          <input type="range" className="sxi-range" min={1} max={6} value={rows} onChange={(e) => setRows(Number(e.target.value))} />
        </div>
      </div>
      {srcUrl && tiles.length === 0 && (
        <div className="panel-box" style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
            <img src={srcUrl} alt="Grid preview" style={{ maxWidth: '100%', maxHeight: 360, display: 'block' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
                pointerEvents: 'none'
              }}
            >
              {Array.from({ length: cols * rows }).map((_, idx) => (
                <div key={idx} style={{ border: '1px dashed rgba(59,130,246,0.9)' }} />
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={!file} onClick={splitGrid}>
          Slice {cols}×{rows} Grid
        </button>
        {tiles.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={downloadZip}>
            <Download size={14} /> Download {tiles.length} Tiles as ZIP
          </button>
        )}
      </div>
      {tiles.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '4px' }}>
          {tiles.map((t, i) => (
            <img key={i} src={t} alt={`Tile ${i + 1}`} style={{ width: '100%', display: 'block', border: '1px solid var(--border)' }} />
          ))}
        </div>
      )}
    </div>
  );
}
