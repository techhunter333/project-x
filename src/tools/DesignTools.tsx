import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { copyToClipboard, downloadBlob, downloadText, loadImageElement } from '../utils/fileHelpers';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16) || 0;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  const hh = ((h % 360) + 360) % 360;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

// 1. COLOR SPACE, PALETTE HARMONIES & RANDOM COLOR STUDIO
export function ColorStudioTool() {
  const { showToast } = useApp();
  const [hex, setHex] = useState('#2563eb');
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const maxC = Math.max(r, g, b) / 255;
  const minC = Math.min(r, g, b) / 255;
  const hsvV = Math.round(maxC * 100);
  const hsvS = maxC === 0 ? 0 : Math.round(((maxC - minC) / maxC) * 100);
  const k = 1 - maxC;
  const c = k === 1 ? 0 : Math.round(((1 - r / 255 - k) / (1 - k)) * 100);
  const m = k === 1 ? 0 : Math.round(((1 - g / 255 - k) / (1 - k)) * 100);
  const y = k === 1 ? 0 : Math.round(((1 - b / 255 - k) / (1 - k)) * 100);

  const randomHex = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(3));
    setHex(rgbToHex(bytes[0], bytes[1], bytes[2]));
  };

  const harmonies = useMemo(
    () => [
      { label: 'Complementary', colors: [hex, hslToHex(h + 180, s, l)] },
      { label: 'Analogous', colors: [hslToHex(h - 30, s, l), hex, hslToHex(h + 30, s, l)] },
      { label: 'Triadic', colors: [hex, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l)] },
      { label: 'Split Comp', colors: [hex, hslToHex(h + 150, s, l), hslToHex(h + 210, s, l)] }
    ],
    [hex, h, s, l]
  );

  const scale = useMemo(() => {
    const steps = [0.85, 0.7, 0.55, 0.35, 0.15, 0, -0.18, -0.36, -0.55, -0.72];
    return steps.map((delta, i) => {
      const mix = (ch: number) => (delta >= 0 ? ch + (255 - ch) * delta : ch * (1 + delta));
      return { stop: (i + 1) * 100, hex: rgbToHex(mix(r), mix(g), mix(b)) };
    });
  }, [r, g, b]);

  const formats = [
    ['HEX', hex.toUpperCase()],
    ['RGB', `rgb(${r}, ${g}, ${b})`],
    ['HSL', `hsl(${h}, ${s}%, ${l}%)`],
    ['HSV', `hsv(${h}, ${hsvS}%, ${hsvV}%)`],
    ['CMYK', `cmyk(${c}%, ${m}%, ${y}%, ${Math.round(k * 100)}%)`]
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-2">
        <div className="panel-box" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} style={{ width: 64, height: 64, border: '1px solid var(--border)', background: 'none' }} />
          <div className="field-group" style={{ flex: 1, minWidth: 130 }}>
            <label className="field-label">HEX Color</label>
            <input className="sxi-input mono" value={hex} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setHex(e.target.value)} />
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={randomHex}>
            <RefreshCw size={13} /> Random
          </button>
        </div>
        <div className="stat-strip">
          {formats.map(([label, val]) => (
            <button
              key={label}
              type="button"
              className="stat-cell"
              style={{ textAlign: 'left', border: 'none' }}
              onClick={async () => { await copyToClipboard(val); showToast(`Copied ${val}`); }}
            >
              <div className="stat-cell-label">{label}</div>
              <div className="stat-cell-value" style={{ fontSize: '0.78rem' }}>{val}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="panel-grid-2">
        {harmonies.map((hm) => (
          <div key={hm.label} className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="field-label">{hm.label} Harmony</div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${hm.colors.length}, 1fr)`, gap: '6px' }}>
              {hm.colors.map((cHex, idx) => (
                <button
                  key={`${hm.label}-${idx}`}
                  type="button"
                  onClick={async () => { await copyToClipboard(cHex); showToast(`Copied ${cHex}`); }}
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-card)', padding: 0, textAlign: 'left', borderRadius: 2 }}
                >
                  <div style={{ height: 36, background: cHex }} />
                  <div className="mono" style={{ padding: '0.25rem 0.35rem', fontSize: '0.68rem', color: 'var(--text-main)' }}>{cHex}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="panel-box">
        <div className="field-label" style={{ marginBottom: '0.65rem' }}>10-Step Architectural Tint / Shade Scale (click to copy)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '6px' }}>
          {scale.map((st) => (
            <button
              key={st.stop}
              type="button"
              onClick={async () => { await copyToClipboard(st.hex); showToast(`Copied ${st.hex}`); }}
              style={{ border: '1px solid var(--border)', background: 'var(--bg-card)', padding: 0, textAlign: 'left', borderRadius: 2 }}
            >
              <div style={{ height: 48, background: st.hex }} />
              <div className="mono" style={{ padding: '0.35rem 0.45rem', fontSize: '0.68rem', color: 'var(--text-main)' }}>
                {st.stop} · {st.hex}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 2. WCAG CONTRAST CHECKER
export function WcagContrastTool() {
  const [fg, setFg] = useState('#ffffff');
  const [bg, setBg] = useState('#000000');

  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Foreground Text</label>
          <div className="toolbar-row">
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: 42, height: 36, border: '1px solid var(--border)' }} />
            <input className="sxi-input mono" value={fg} onChange={(e) => setFg(e.target.value)} />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Background Surface</label>
          <div className="toolbar-row">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: 42, height: 36, border: '1px solid var(--border)' }} />
            <input className="sxi-input mono" value={bg} onChange={(e) => setBg(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Contrast Ratio</div><div className="stat-cell-value">{ratio.toFixed(2)}:1</div></div>
        <div className="stat-cell"><div className="stat-cell-label">AA Normal (4.5:1)</div><div className="stat-cell-value" style={{ color: ratio >= 4.5 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{ratio >= 4.5 ? 'PASS' : 'FAIL'}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">AA Large (3.0:1)</div><div className="stat-cell-value" style={{ color: ratio >= 3 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{ratio >= 3 ? 'PASS' : 'FAIL'}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">AAA Normal (7.0:1)</div><div className="stat-cell-value" style={{ color: ratio >= 7 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{ratio >= 7 ? 'PASS' : 'FAIL'}</div></div>
      </div>

      <div style={{ background: bg, color: fg, padding: '2rem', border: '1px solid var(--border)', borderRadius: 2 }}>
        <div style={{ fontSize: '1.45rem', fontWeight: 600 }}>Project X Architectural Specimen</div>
        <p style={{ marginTop: '0.5rem', fontSize: '0.92rem' }}>
          The quick brown fox jumps over the lazy dog. Verify legibility across body text, buttons, and technical labels.
        </p>
      </div>
    </div>
  );
}

// 3. CSS GRADIENT & SHADOW LAB
export function CssGradientTool() {
  const { showToast } = useApp();
  const [type, setType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState(120);
  const [c1, setC1] = useState('#2563eb');
  const [c2, setC2] = useState('#09090b');
  const [c3, setC3] = useState('#ef4444');
  const [blur, setBlur] = useState(32);

  const grad =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`
      : type === 'radial'
        ? `radial-gradient(circle at center, ${c1} 0%, ${c2} 55%, ${c3} 100%)`
        : `conic-gradient(from ${angle}deg, ${c1}, ${c2}, ${c3}, ${c1})`;

  const cssCode = `background: ${grad};\nbox-shadow: 0 18px ${blur}px rgba(0, 0, 0, 0.45);`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ height: 190, background: grad, border: '1px solid var(--border)', borderRadius: 2, boxShadow: `0 18px ${blur}px rgba(0,0,0,0.45)` }} />
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Gradient Type</label>
          <select className="sxi-select" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
            <option value="conic">Conic</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label"><span>Angle</span><span>{angle}°</span></label>
          <input type="range" className="sxi-range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label"><span>Shadow Blur</span><span>{blur}px</span></label>
          <input type="range" className="sxi-range" min={0} max={90} value={blur} onChange={(e) => setBlur(Number(e.target.value))} />
        </div>
      </div>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Stop 1</label><input type="color" className="sxi-input" style={{ height: 38, padding: 3 }} value={c1} onChange={(e) => setC1(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Stop 2</label><input type="color" className="sxi-input" style={{ height: 38, padding: 3 }} value={c2} onChange={(e) => setC2(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Stop 3</label><input type="color" className="sxi-input" style={{ height: 38, padding: 3 }} value={c3} onChange={(e) => setC3(e.target.value)} /></div>
      </div>
      <div className="panel-box toolbar-between">
        <pre className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{cssCode}</pre>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(cssCode); showToast('Copied CSS'); }}>
          <Copy size={12} /> Copy CSS
        </button>
      </div>
    </div>
  );
}

// 4. SVG OPTIMIZER & RASTERIZER
export function SvgOptimizerTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [svg, setSvg] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <!-- Sample mark -->\n  <rect width="120" height="120" rx="4" fill="#000000" />\n  <path d="M24 92 L96 28 M42 28 L78 92" stroke="#ffffff" stroke-width="8" stroke-linecap="square" />\n  <rect x="92" y="88" width="12" height="8" fill="#ef4444" />\n</svg>`
  );
  const [scale, setScale] = useState(2);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.svg')) staged.text().then(setSvg).catch(() => {});
  }, [consumeStagedFile]);

  const optimized = useMemo(
    () =>
      svg
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s{2,}/g, ' ')
        .replace(/>\s+</g, '><')
        .replace(/\s+\/>/g, '/>')
        .trim(),
    [svg]
  );

  const exportPng = async () => {
    const blob = new Blob([optimized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await loadImageElement(url);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(64, (img.naturalWidth || 512) * scale);
      canvas.height = Math.max(64, (img.naturalHeight || 512) * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((png) => {
        if (png) {
          downloadBlob(png, 'projectx-rasterized.png');
          showToast(`Exported ${canvas.width}×${canvas.height} PNG`);
        }
      }, 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const svgMeta = useMemo(() => {
    const vb = svg.match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1] || '—';
    const els = (svg.match(/<(path|rect|circle|ellipse|line|polygon|polyline|text|g)\b/gi) || []).length;
    const unsafe = /<script\b|\bon\w+\s*=|javascript:/i.test(svg);
    return { vb, els, unsafe };
  }, [svg]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Original</div><div className="stat-cell-value">{svg.length} B</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Optimized</div><div className="stat-cell-value">{optimized.length} B</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Saved</div><div className="stat-cell-value" style={{ color: 'var(--accent-green)' }}>{svg.length ? Math.round((1 - optimized.length / svg.length) * 100) : 0}%</div></div>
        <div className="stat-cell"><div className="stat-cell-label">viewBox</div><div className="stat-cell-value" style={{ fontSize: '0.78rem' }}>{svgMeta.vb}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Elements</div><div className="stat-cell-value">{svgMeta.els}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Safety</div><div className="stat-cell-value" style={{ color: svgMeta.unsafe ? 'var(--accent-red)' : 'var(--accent-green)' }}>{svgMeta.unsafe ? 'UNSAFE' : 'SAFE'}</div></div>
      </div>
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" style={{ minHeight: 220 }} value={svg} onChange={(e) => setSvg(e.target.value)} />
        <div className="panel-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 220 }}>
          <img
            alt="SVG Preview"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(optimized)}`}
            style={{ maxWidth: '100%', maxHeight: 200 }}
          />
        </div>
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { downloadText(optimized, 'optimized.svg', 'image/svg+xml'); showToast('Downloaded optimized SVG'); }}>
          <Download size={13} /> Download Optimized SVG
        </button>
        <select className="sxi-select" style={{ width: 'auto', height: 30, padding: '0 0.5rem' }} value={scale} onChange={(e) => setScale(Number(e.target.value))}>
          <option value={1}>PNG 1×</option>
          <option value={2}>PNG 2×</option>
          <option value={4}>PNG 4×</option>
        </select>
        <button type="button" className="btn btn-secondary btn-sm" onClick={exportPng}>
          <Download size={13} /> Rasterize to PNG
        </button>
      </div>
    </div>
  );
}

// 5. PLACEHOLDER & OG CARD GENERATOR
export function PlaceholderGenTool() {
  const { showToast } = useApp();
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(630);
  const [bg, setBg] = useState('#09090b');
  const [fg, setFg] = useState('#ffffff');
  const [accent, setAccent] = useState('#2563eb');
  const [title, setTitle] = useState('PROJECT X // 1200×630');

  const svgMarkup = useMemo(
    () =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="48" y="48" width="22" height="3" fill="#ef4444"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Inter, sans-serif" font-size="${Math.max(18, Math.round(Math.min(width, height) * 0.085))}" font-weight="600">${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
  <text x="50%" y="${Math.round(height * 0.62)}" dominant-baseline="middle" text-anchor="middle" fill="${fg}" fill-opacity="0.55" font-family="monospace" font-size="${Math.max(12, Math.round(Math.min(width, height) * 0.032))}">${width} × ${height} PX</text>
</svg>`,
    [width, height, bg, fg, accent, title]
  );

  const downloadPng = async () => {
    const url = URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = await loadImageElement(url);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, `placeholder-${width}x${height}.png`);
          showToast(`Exported ${width}×${height} PNG`);
        }
      }, 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Width (px)</label><input type="number" className="sxi-input mono" value={width} onChange={(e) => setWidth(Math.max(64, Number(e.target.value)))} /></div>
        <div className="field-group"><label className="field-label">Height (px)</label><input type="number" className="sxi-input mono" value={height} onChange={(e) => setHeight(Math.max(64, Number(e.target.value)))} /></div>
        <div className="field-group"><label className="field-label">Label Text</label><input className="sxi-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      </div>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Background</label><input type="color" className="sxi-input" style={{ height: 36, padding: 3 }} value={bg} onChange={(e) => setBg(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Text</label><input type="color" className="sxi-input" style={{ height: 36, padding: 3 }} value={fg} onChange={(e) => setFg(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Frame Accent</label><input type="color" className="sxi-input" style={{ height: 36, padding: 3 }} value={accent} onChange={(e) => setAccent(e.target.value)} /></div>
      </div>
      <div className="panel-box" style={{ textAlign: 'center' }}>
        <img alt="Placeholder preview" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`} style={{ maxWidth: '100%', maxHeight: 280, border: '1px solid var(--border)' }} />
      </div>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={downloadPng}><Download size={13} /> Download PNG</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadText(svgMarkup, `placeholder-${width}x${height}.svg`, 'image/svg+xml')}><Download size={13} /> Download SVG</button>
      </div>
    </div>
  );
}
