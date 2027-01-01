import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';
import {
  ColorStudioTool,
  CssGradientTool,
  SvgOptimizerTool,
  WcagContrastTool
} from '../DesignTools';
import { DesignVisualStudio } from './DesignProcessors';
import { CssButtonStudio, CssPatternMeshStudio, FontPairingStudio, TextShadowStudio } from './DesignProStudios';
import { ColorBlindnessStudio } from './MissingProStudios';

// DESIGN LAYOUT CALCULATORS (PX->REM, CLAMP, ASPECT RATIO, DPI, GOLDEN RATIO, TYPE SCALE, GRID)
function DesignLayoutEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [px, setPx] = useState(24);
  const [rootPx, setRootPx] = useState(16);
  const [minPx, setMinPx] = useState(16);
  const [maxPx, setMaxPx] = useState(42);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1280);
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);

  const rem = px / Math.max(1, rootPx);
  const slope = (maxPx - minPx) / Math.max(1, maxVw - minVw);
  const intercept = minPx - slope * minVw;
  const clampCss = `clamp(${(minPx / rootPx).toFixed(3)}rem, ${(intercept / rootPx).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxPx / rootPx).toFixed(3)}rem)`;

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(Math.round(w) || 1, Math.round(h) || 1);
  const ratioLabel = `${Math.round(w) / d}:${Math.round(h) / d}`;
  const goldenMajor = (px * 1.6180339887).toFixed(2);
  const goldenMinor = (px / 1.6180339887).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="field-label">PX ↔ REM &amp; Golden Ratio ({tool.name})</div>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Pixels (px)</label><input type="number" className="sxi-input mono" value={px} onChange={(e) => setPx(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Root Base (px)</label><input type="number" className="sxi-input mono" value={rootPx} onChange={(e) => setRootPx(Math.max(1, Number(e.target.value)))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">REM</div><div className="stat-cell-value">{rem.toFixed(4)}rem</div></div>
          <div className="stat-cell"><div className="stat-cell-label">PT (96 DPI)</div><div className="stat-cell-value">{(px * 0.75).toFixed(2)}pt</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Golden ×1.618</div><div className="stat-cell-value">{goldenMajor}px</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Golden ÷1.618</div><div className="stat-cell-value">{goldenMinor}px</div></div>
        </div>
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="toolbar-between">
          <div className="field-label">Fluid CSS clamp() Typography Generator</div>
          <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(`font-size: ${clampCss};`); showToast('Copied clamp() CSS'); }}>
            <Copy size={12} /> Copy CSS
          </button>
        </div>
        <div className="panel-grid-2">
          <div className="toolbar-row">
            <input type="number" className="sxi-input mono" value={minPx} onChange={(e) => setMinPx(Number(e.target.value))} title="Min px" />
            <input type="number" className="sxi-input mono" value={maxPx} onChange={(e) => setMaxPx(Number(e.target.value))} title="Max px" />
          </div>
          <div className="toolbar-row">
            <input type="number" className="sxi-input mono" value={minVw} onChange={(e) => setMinVw(Number(e.target.value))} title="Min viewport" />
            <input type="number" className="sxi-input mono" value={maxVw} onChange={(e) => setMaxVw(Number(e.target.value))} title="Max viewport" />
          </div>
        </div>
        <div className="mono" style={{ fontSize: '0.84rem', color: 'var(--accent-blue-ink)' }}>font-size: {clampCss};</div>
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="field-label">Aspect Ratio &amp; Viewport Resolution</div>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Width (px)</label><input type="number" className="sxi-input mono" value={w} onChange={(e) => setW(Math.max(1, Number(e.target.value)))} /></div>
          <div className="field-group"><label className="field-label">Height (px)</label><input type="number" className="sxi-input mono" value={h} onChange={(e) => setH(Math.max(1, Number(e.target.value)))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Aspect Ratio</div><div className="stat-cell-value">{ratioLabel}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Decimal</div><div className="stat-cell-value">{(w / Math.max(1, h)).toFixed(3)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Megapixels</div><div className="stat-cell-value">{((w * h) / 1e6).toFixed(2)} MP</div></div>
        </div>
      </div>
    </div>
  );
}

export function DesignEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (id === 'color-blindness-simulator') return <ColorBlindnessStudio />;
  if (id === 'css-button-generator') return <CssButtonStudio />;
  if (id === 'text-shadow-generator') return <TextShadowStudio />;
  if (id === 'font-pairing') return <FontPairingStudio />;
  if (id === 'pattern-generator' || id === 'css-pattern-generator' || id === 'mesh-gradient-generator' || id === 'background-generator' || id === 'noise-texture-generator' || id === 'css-noise-generator') {
    return <CssPatternMeshStudio tool={tool} />;
  }
  if (
    id === 'glassmorphism-generator' || id === 'neumorphism-generator' || id === 'neo-brutalism-generator' ||
    id === 'border-radius' || id === 'css-blob-generator' || id === 'font-inspector'
  ) {
    return <DesignVisualStudio tool={tool} />;
  }
  switch (tool.engine) {
    case 'design-color':
      return <ColorStudioTool />;
    case 'design-contrast':
      return <WcagContrastTool />;
    case 'design-css':
      return <CssGradientTool />;
    case 'design-svg':
      return <SvgOptimizerTool />;
    default:
      return <DesignLayoutEngine tool={tool} />;
  }
}
