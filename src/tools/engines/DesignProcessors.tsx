import { useState } from 'react';
import { Copy } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, formatBytes } from '../../utils/fileHelpers';

// CSS GLASSMORPHISM / NEUMORPHISM / NEO-BRUTALISM / 8-POINT BORDER RADIUS / BLOB / FONT INSPECTOR
export function DesignVisualStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [blur, setBlur] = useState(16);
  const [alpha, setAlpha] = useState(0.18);
  const [r1, setR1] = useState(32);
  const [r2, setR2] = useState(68);
  const [r3, setR3] = useState(54);
  const [r4, setR4] = useState(46);
  const [accent, setAccent] = useState('#2563eb');
  const [fontName, setFontName] = useState('');
  const [fontMeta, setFontMeta] = useState<{ name: string; size: string } | null>(null);

  if (tool.id === 'font-inspector') {
    const loadFont = async (f: File) => {
      const fam = `ProjectXPreview_${Date.now()}`;
      const face = new FontFace(fam, await f.arrayBuffer());
      await face.load();
      document.fonts.add(face);
      setFontName(fam);
      setFontMeta({ name: f.name, size: formatBytes(f.size) });
      showToast(`Loaded local font ${f.name}`);
    };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <FileDrop accept=".ttf,.otf,.woff,.woff2" label={fontMeta ? `${fontMeta.name} (${fontMeta.size})` : 'Drop a .TTF, .OTF, .WOFF, or .WOFF2 font file to inspect locally'} onFiles={(l) => l[0] && void loadFont(l[0])} />
        {fontName && (
          <div className="panel-box" style={{ fontFamily: fontName, color: 'var(--text-main)' }}>
            <div style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Sphinx of black quartz, judge my vow.</div>
            <div style={{ fontSize: '1.1rem', opacity: 0.85 }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789</div>
          </div>
        )}
      </div>
    );
  }

  const isRadius = tool.id === 'border-radius' || tool.id === 'css-blob-generator';
  const isBrutal = tool.id === 'neo-brutalism-generator';
  const isNeu = tool.id === 'neumorphism-generator';

  const cssCode = isRadius
    ? `border-radius: ${r1}% ${100 - r1}% ${r2}% ${100 - r2}% / ${r3}% ${r4}% ${100 - r4}% ${100 - r3}%;`
    : isBrutal
      ? `background: ${accent};\ncolor: #ffffff;\nborder: 3px solid #000000;\nbox-shadow: 6px 6px 0px #000000;`
      : isNeu
        ? `background: #141418;\nborder-radius: 18px;\nbox-shadow: 10px 10px 24px #08080a, -10px -10px 24px #202026;`
        : `background: rgba(255, 255, 255, ${alpha});\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid rgba(255, 255, 255, 0.22);`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        className="panel-box"
        style={{
          minHeight: 220,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isNeu ? '#141418' : `linear-gradient(135deg, ${accent}55, #09090b 65%, #ef444444)`
        }}
      >
        <div
          style={{
            width: 190,
            height: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 600,
            ...(isRadius
              ? { background: accent, borderRadius: `${r1}% ${100 - r1}% ${r2}% ${100 - r2}% / ${r3}% ${r4}% ${100 - r4}% ${100 - r3}%` }
              : isBrutal
                ? { background: accent, border: '3px solid #000', boxShadow: '6px 6px 0 #000' }
                : isNeu
                  ? { background: '#141418', borderRadius: 18, boxShadow: '10px 10px 24px #08080a, -10px -10px 24px #202026' }
                  : { background: `rgba(255,255,255,${alpha})`, backdropFilter: `blur(${blur}px)`, border: '1px solid rgba(255,255,255,0.22)' })
          }}
        >
          Project X
        </div>
      </div>

      {isRadius ? (
        <div className="panel-grid-2">
          <input type="range" className="sxi-range" min={10} max={90} value={r1} onChange={(e) => setR1(Number(e.target.value))} />
          <input type="range" className="sxi-range" min={10} max={90} value={r2} onChange={(e) => setR2(Number(e.target.value))} />
          <input type="range" className="sxi-range" min={10} max={90} value={r3} onChange={(e) => setR3(Number(e.target.value))} />
          <input type="range" className="sxi-range" min={10} max={90} value={r4} onChange={(e) => setR4(Number(e.target.value))} />
        </div>
      ) : (
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label"><span>Blur</span><span>{blur}px</span></label><input type="range" className="sxi-range" min={0} max={40} value={blur} onChange={(e) => setBlur(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label"><span>Opacity</span><span>{Math.round(alpha * 100)}%</span></label><input type="range" className="sxi-range" min={0.04} max={0.6} step={0.02} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Accent</label><input type="color" className="sxi-input" style={{ height: 34, padding: 2 }} value={accent} onChange={(e) => setAccent(e.target.value)} /></div>
        </div>
      )}

      <div className="panel-box toolbar-between">
        <pre className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>{cssCode}</pre>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(cssCode); showToast('Copied CSS'); }}><Copy size={12} /> Copy CSS</button>
      </div>
    </div>
  );
}
