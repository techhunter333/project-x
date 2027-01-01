import { useState } from 'react';
import { Copy } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, loadImageElement, readFileAsDataURL } from '../../utils/fileHelpers';

// 1. QUADRATIC SOLVER, GCD/LCM, FACTORIAL, PERCENTAGE, FRACTION CALCULATOR
export function MathDedicatedStudio({ tool }: { tool: RawToolEntry }) {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(6);
  const [n1, setN1] = useState(48);
  const [n2, setN2] = useState(18);
  const [factN, setFactN] = useState(20);
  const [pctVal, setPctVal] = useState(250);
  const [pctRate, setPctRate] = useState(15);

  if (tool.id === 'quadratic-solver') {
    const disc = b * b - 4 * a * c;
    const roots =
      a === 0
        ? 'a cannot be 0'
        : disc > 0
          ? `x₁ = ${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(4)},  x₂ = ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(4)}`
          : disc === 0
            ? `x = ${(-b / (2 * a)).toFixed(4)} (double root)`
            : `x = ${(-b / (2 * a)).toFixed(4)} ± ${(Math.sqrt(-disc) / (2 * a)).toFixed(4)}i`;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">a (x²)</label><input type="number" className="sxi-input mono" value={a} onChange={(e) => setA(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">b (x)</label><input type="number" className="sxi-input mono" value={b} onChange={(e) => setB(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">c (constant)</label><input type="number" className="sxi-input mono" value={c} onChange={(e) => setC(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Equation</div><div className="stat-cell-value">{a}x² + {b}x + {c} = 0</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Discriminant (Δ)</div><div className="stat-cell-value">{disc}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Roots</div><div className="stat-cell-value" style={{ fontSize: '0.88rem', color: 'var(--accent-blue-ink)' }}>{roots}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id === 'gcd-lcm' || tool.id === 'ratio-calculator' || tool.id === 'proportion-calculator' || tool.id === 'fraction-calculator') {
    const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
    const g = gcd(Math.round(n1), Math.round(n2)) || 1;
    const lcm = Math.abs(Math.round(n1) * Math.round(n2)) / g;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">First Integer / Numerator</label><input type="number" className="sxi-input mono" value={n1} onChange={(e) => setN1(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Second Integer / Denominator</label><input type="number" className="sxi-input mono" value={n2} onChange={(e) => setN2(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">GCD</div><div className="stat-cell-value">{g}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">LCM</div><div className="stat-cell-value">{lcm}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Simplified Ratio / Fraction</div><div className="stat-cell-value">{Math.round(n1) / g} : {Math.round(n2) / g}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Decimal</div><div className="stat-cell-value">{n2 !== 0 ? (n1 / n2).toFixed(6) : '∞'}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id === 'factorial-calculator') {
    const clamped = Math.max(0, Math.min(200, Math.floor(factN)));
    let res = 1n;
    for (let i = 2n; i <= BigInt(clamped); i++) res *= i;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="field-group"><label className="field-label">Integer n (0 – 200)</label><input type="number" className="sxi-input mono" value={factN} onChange={(e) => setFactN(Number(e.target.value))} /></div>
        <div className="panel-box mono" style={{ wordBreak: 'break-all', color: 'var(--text-main)' }}>
          {clamped}! = {res.toString()}
        </div>
      </div>
    );
  }

  // Percentage / Percentage Change
  const pctOf = (pctVal * pctRate) / 100;
  const pctChange = pctVal !== 0 ? ((pctRate - pctVal) / Math.abs(pctVal)) * 100 : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Base Value (X)</label><input type="number" className="sxi-input mono" value={pctVal} onChange={(e) => setPctVal(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Percent or New Value (Y)</label><input type="number" className="sxi-input mono" value={pctRate} onChange={(e) => setPctRate(Number(e.target.value))} /></div>
      </div>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">{pctRate}% of {pctVal}</div><div className="stat-cell-value">{pctOf.toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">{pctVal} + {pctRate}%</div><div className="stat-cell-value">{(pctVal + pctOf).toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">{pctVal} - {pctRate}%</div><div className="stat-cell-value">{(pctVal - pctOf).toFixed(2)}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">% Change (X → Y)</div><div className="stat-cell-value">{pctChange >= 0 ? '+' : ''}{pctChange.toFixed(2)}%</div></div>
      </div>
    </div>
  );
}

// 2. QR CODE SCANNER (IMAGE UPLOAD USING NATIVE BarcodeDetector)
export function QrScannerStudio() {
  const { showToast } = useApp();
  const [previewUrl, setPreviewUrl] = useState('');
  const [decoded, setDecoded] = useState('');
  const [error, setError] = useState('');

  const scanFile = async (f: File) => {
    setError('');
    setDecoded('');
    const dataUrl = await readFileAsDataURL(f);
    setPreviewUrl(dataUrl);
    const BD = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (img: HTMLImageElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!BD) {
      setError('Your browser does not expose the native BarcodeDetector API (supported in Chrome/Edge on Desktop & Android).');
      return;
    }
    try {
      const img = await loadImageElement(dataUrl);
      const detector = new BD({ formats: ['qr_code', 'code_128', 'ean_13', 'upc_a'] });
      const results = await detector.detect(img);
      if (!results.length) setError('No QR code or barcode detected in this image.');
      else setDecoded(results.map((r) => r.rawValue).join('\n'));
    } catch {
      setError('Could not decode barcode from image.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop accept="image/*" label="Drop a QR code or barcode image / screenshot to decode locally" onFiles={(l) => l[0] && void scanFile(l[0])} />
      {previewUrl && (
        <div className="panel-box" style={{ textAlign: 'center' }}>
          <img src={previewUrl} alt="Uploaded QR code" style={{ maxWidth: '100%', maxHeight: 240, objectFit: 'contain', border: '1px solid var(--border)' }} />
        </div>
      )}
      {error && <div className="sxi-alert is-error">{error}</div>}
      {decoded && (
        <div className="panel-box toolbar-between">
          <div className="mono" style={{ color: 'var(--text-main)', wordBreak: 'break-all' }}>{decoded}</div>
          <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(decoded); showToast('Copied decoded payload'); }}><Copy size={12} /> Copy</button>
        </div>
      )}
    </div>
  );
}
