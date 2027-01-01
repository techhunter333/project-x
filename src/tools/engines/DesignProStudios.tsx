import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';

// 1. CSS BUTTON GENERATOR
export function CssButtonStudio() {
  const { showToast } = useApp();
  const [label, setLabel] = useState('Deploy Locally');
  const [style, setStyle] = useState<'solid' | 'outline' | 'soft' | 'brutal'>('solid');
  const [accent, setAccent] = useState('#2563eb');
  const [radius, setRadius] = useState(2);
  const [padX, setPadX] = useState(22);
  const [padY, setPadY] = useState(11);

  const btnStyle: React.CSSProperties =
    style === 'solid'
      ? { background: accent, color: '#fff', border: `1px solid ${accent}` }
      : style === 'outline'
        ? { background: 'transparent', color: accent, border: `1.5px solid ${accent}` }
        : style === 'soft'
          ? { background: `${accent}24`, color: accent, border: `1px solid ${accent}44` }
          : { background: accent, color: '#fff', border: '2.5px solid #000', boxShadow: '4px 4px 0 #000' };

  const cssCode = `.btn-custom {\n  padding: ${padY}px ${padX}px;\n  border-radius: ${radius}px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: all 0.16s ease;\n  background: ${btnStyle.background};\n  color: ${btnStyle.color};\n  border: ${btnStyle.border};${btnStyle.boxShadow ? `\n  box-shadow: ${btnStyle.boxShadow};` : ''}\n}\n.btn-custom:hover { opacity: 0.9; transform: translateY(-1px); }`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-box" style={{ minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <button type="button" style={{ ...btnStyle, padding: `${padY}px ${padX}px`, borderRadius: radius, fontWeight: 600, fontSize: '0.9rem' }}>
          {label}
        </button>
      </div>
      <div className="toolbar-row">
        {(['solid', 'outline', 'soft', 'brutal'] as const).map((s) => (
          <button key={s} type="button" className={`tab-btn ${style === s ? 'is-active' : ''}`} onClick={() => setStyle(s)}>{s.toUpperCase()}</button>
        ))}
      </div>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Button Text</label><input className="sxi-input" value={label} onChange={(e) => setLabel(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Accent Color</label><input type="color" className="sxi-input" style={{ height: 36, padding: 2 }} value={accent} onChange={(e) => setAccent(e.target.value)} /></div>
        <div className="field-group"><label className="field-label"><span>Radius ({radius}px)</span><span>Pad ({padX}×{padY})</span></label><div className="toolbar-row"><input type="range" className="sxi-range" min={0} max={32} value={radius} onChange={(e) => setRadius(Number(e.target.value))} /><input type="range" className="sxi-range" min={10} max={44} value={padX} onChange={(e) => setPadX(Number(e.target.value))} /></div></div>
      </div>
      <div className="panel-box toolbar-between">
        <pre className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{cssCode}</pre>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(cssCode); showToast('Copied Button CSS'); }}><Copy size={12} /> Copy CSS</button>
      </div>
    </div>
  );
}

// 2. TEXT SHADOW GENERATOR
export function TextShadowStudio() {
  const { showToast } = useApp();
  const [text, setText] = useState('PROJECT X');
  const [x, setX] = useState(0);
  const [y, setY] = useState(6);
  const [blur, setBlur] = useState(18);
  const [color, setColor] = useState('#2563eb');
  const [preset, setPreset] = useState<'custom' | 'neon' | 'extrude' | 'brutal'>('custom');

  const shadow =
    preset === 'neon'
      ? `0 0 8px ${color}, 0 0 24px ${color}, 0 0 48px ${color}`
      : preset === 'extrude'
        ? `1px 1px 0 ${color}, 2px 2px 0 ${color}, 3px 3px 0 ${color}, 4px 4px 0 ${color}, 5px 5px 0 ${color}`
        : preset === 'brutal'
          ? `4px 4px 0 #000000`
          : `${x}px ${y}px ${blur}px ${color}`;

  const cssCode = `text-shadow: ${shadow};`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-box" style={{ minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-main)', textShadow: shadow }}>{text}</div>
      </div>
      <div className="toolbar-row">
        {(['custom', 'neon', 'extrude', 'brutal'] as const).map((p) => (
          <button key={p} type="button" className={`tab-btn ${preset === p ? 'is-active' : ''}`} onClick={() => setPreset(p)}>{p.toUpperCase()}</button>
        ))}
      </div>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Sample Text</label><input className="sxi-input" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div className="field-group"><label className="field-label"><span>Offset X/Y ({x}/{y}px)</span><span>Blur {blur}px</span></label><div className="toolbar-row"><input type="range" className="sxi-range" min={-30} max={30} value={x} onChange={(e) => { setPreset('custom'); setX(Number(e.target.value)); }} /><input type="range" className="sxi-range" min={-30} max={30} value={y} onChange={(e) => { setPreset('custom'); setY(Number(e.target.value)); }} /><input type="range" className="sxi-range" min={0} max={60} value={blur} onChange={(e) => { setPreset('custom'); setBlur(Number(e.target.value)); }} /></div></div>
        <div className="field-group"><label className="field-label">Shadow Color</label><input type="color" className="sxi-input" style={{ height: 36, padding: 2 }} value={color} onChange={(e) => setColor(e.target.value)} /></div>
      </div>
      <div className="panel-box toolbar-between">
        <code className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>{cssCode}</code>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(cssCode); showToast('Copied CSS'); }}><Copy size={12} /> Copy CSS</button>
      </div>
    </div>
  );
}

// 3. CSS PATTERN & MESH BACKGROUND GENERATOR
export function CssPatternMeshStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [kind, setKind] = useState<'dots' | 'grid' | 'stripes' | 'mesh'>(
    tool.id.includes('mesh') || tool.id.includes('background') ? 'mesh' : 'dots'
  );
  const [bg, setBg] = useState('#09090b');
  const [fg, setFg] = useState('#2563eb');
  const [fg2, setFg2] = useState('#ef4444');
  const [size, setSize] = useState(24);

  const cssBg =
    kind === 'dots'
      ? `background-color: ${bg};\nbackground-image: radial-gradient(${fg} 1.2px, transparent 1.2px);\nbackground-size: ${size}px ${size}px;`
      : kind === 'grid'
        ? `background-color: ${bg};\nbackground-image: linear-gradient(to right, ${fg}33 1px, transparent 1px), linear-gradient(to bottom, ${fg}33 1px, transparent 1px);\nbackground-size: ${size}px ${size}px;`
        : kind === 'stripes'
          ? `background-color: ${bg};\nbackground-image: repeating-linear-gradient(45deg, ${fg}26 0, ${fg}26 2px, transparent 0, transparent ${size}px);`
          : `background-color: ${bg};\nbackground-image: radial-gradient(at 18% 22%, ${fg}88 0px, transparent 52%), radial-gradient(at 82% 76%, ${fg2}66 0px, transparent 54%);`;

  const previewStyle: React.CSSProperties =
    kind === 'dots'
      ? { backgroundColor: bg, backgroundImage: `radial-gradient(${fg} 1.2px, transparent 1.2px)`, backgroundSize: `${size}px ${size}px` }
      : kind === 'grid'
        ? { backgroundColor: bg, backgroundImage: `linear-gradient(to right, ${fg}33 1px, transparent 1px), linear-gradient(to bottom, ${fg}33 1px, transparent 1px)`, backgroundSize: `${size}px ${size}px` }
        : kind === 'stripes'
          ? { backgroundColor: bg, backgroundImage: `repeating-linear-gradient(45deg, ${fg}26 0, ${fg}26 2px, transparent 0, transparent ${size}px)` }
          : { backgroundColor: bg, backgroundImage: `radial-gradient(at 18% 22%, ${fg}88 0px, transparent 52%), radial-gradient(at 82% 76%, ${fg2}66 0px, transparent 54%)` };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ ...previewStyle, height: 210, border: '1px solid var(--border)', borderRadius: 2 }} />
      <div className="toolbar-row">
        {(['dots', 'grid', 'stripes', 'mesh'] as const).map((k) => (
          <button key={k} type="button" className={`tab-btn ${kind === k ? 'is-active' : ''}`} onClick={() => setKind(k)}>{k.toUpperCase()}</button>
        ))}
      </div>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Base Surface</label><input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={bg} onChange={(e) => setBg(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Primary Accent</label><input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={fg} onChange={(e) => setFg(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">{kind === 'mesh' ? 'Secondary Glow' : `Tile Size (${size}px)`}</label>{kind === 'mesh' ? <input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={fg2} onChange={(e) => setFg2(e.target.value)} /> : <input type="range" className="sxi-range" min={8} max={64} value={size} onChange={(e) => setSize(Number(e.target.value))} />}</div>
      </div>
      <div className="panel-box toolbar-between">
        <pre className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{cssBg}</pre>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(cssBg); showToast('Copied CSS'); }}><Copy size={12} /> Copy CSS</button>
      </div>
    </div>
  );
}

// 4. FONT PAIRING STUDIO
const PAIRINGS = [
  { name: 'Project X Architectural', heading: 'Inter', body: 'JetBrains Mono', vibe: 'Technical, razor-sharp dashboards & developer tools' },
  { name: 'Editorial Classic', heading: 'Georgia, serif', body: 'Inter, sans-serif', vibe: 'Long-form journalism, essays & documentation' },
  { name: 'Swiss Modern', heading: 'system-ui, sans-serif', body: 'system-ui, sans-serif', vibe: 'Clean SaaS marketing & minimal product landing pages' },
  { name: 'Terminal Precision', heading: 'JetBrains Mono, monospace', body: 'Inter, sans-serif', vibe: 'Security engineering, CLI docs & telemetry HUDs' }
];

export function FontPairingStudio() {
  const [selected, setSelected] = useState(0);
  const pair = PAIRINGS[selected];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        {PAIRINGS.map((p, i) => (
          <button key={p.name} type="button" className={`tab-btn ${selected === i ? 'is-active' : ''}`} onClick={() => setSelected(i)}>{p.name}</button>
        ))}
      </div>
      <div className="panel-box" style={{ padding: '2rem' }}>
        <div style={{ fontFamily: pair.heading, fontSize: 'clamp(1.6rem, 3.5vw, 2.5rem)', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.12 }}>
          Precision engineering meets quiet visual discipline.
        </div>
        <p style={{ fontFamily: pair.body, marginTop: '0.9rem', fontSize: '0.94rem', color: 'var(--text-body)', maxWidth: 660 }}>
          {pair.vibe}. Every utility in Project X runs locally in browser memory with zero remote file uploads and full offline PWA reliability.
        </p>
        <div className="mono" style={{ marginTop: '1rem', fontSize: '0.74rem', color: 'var(--accent-blue-ink)' }}>
          Heading: {pair.heading} · Body: {pair.body}
        </div>
      </div>
    </div>
  );
}
