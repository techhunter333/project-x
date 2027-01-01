import { useEffect, useState } from 'react';
import { Copy, RefreshCw } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, formatBytes, getExtension } from '../../utils/fileHelpers';

// 1. FULL INTERACTIVE HEX & ASCII VIEWER (OFFSET | 16 HEX BYTES | ASCII)
export function HexViewerStudio() {
  const { consumeStagedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 512;

  const load = async (f: File) => {
    setFile(f);
    setPage(0);
    setBytes(new Uint8Array(await f.slice(0, 65536).arrayBuffer()));
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) void load(staged);
  }, [consumeStagedFile]);

  const rows: { offset: string; hex: string; ascii: string }[] = [];
  if (bytes) {
    const start = page * PAGE_SIZE;
    const end = Math.min(bytes.length, start + PAGE_SIZE);
    for (let i = start; i < end; i += 16) {
      const slice = bytes.subarray(i, Math.min(end, i + 16));
      const hex = Array.from(slice).map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ').padEnd(47, ' ');
      const ascii = Array.from(slice).map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
      rows.push({ offset: i.toString(16).toUpperCase().padStart(8, '0'), hex, ascii });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop label={file ? `${file.name} (${formatBytes(file.size)}) — showing first 64 KB` : 'Drop any binary or text file to inspect raw Hex + ASCII bytes'} onFiles={(l) => l[0] && void load(l[0])} />
      {bytes && (
        <>
          <div className="toolbar-between">
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Offset 0x{(page * PAGE_SIZE).toString(16).toUpperCase().padStart(6, '0')} – 0x{Math.min(bytes.length, (page + 1) * PAGE_SIZE).toString(16).toUpperCase().padStart(6, '0')}
            </span>
            <div className="toolbar-row">
              <button type="button" className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Prev 512B</button>
              <button type="button" className="btn btn-secondary btn-sm" disabled={(page + 1) * PAGE_SIZE >= bytes.length} onClick={() => setPage((p) => p + 1)}>Next 512B</button>
            </div>
          </div>
          <div className="panel-box mono" style={{ overflowX: 'auto', fontSize: '0.74rem', lineHeight: 1.55, maxHeight: 420, overflowY: 'auto' }}>
            {rows.map((r) => (
              <div key={r.offset} style={{ whiteSpace: 'pre' }}>
                <span style={{ color: 'var(--accent-blue-ink)' }}>{r.offset}</span>  <span style={{ color: 'var(--text-main)' }}>{r.hex}</span>  <span style={{ color: 'var(--text-muted)' }}>|{r.ascii}|</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 2. FILE SIZE & FOLDER BREAKDOWN ANALYZER
export function FileSizeAnalyzerStudio() {
  const [files, setFiles] = useState<File[]>([]);
  const totalBytes = files.reduce((s, f) => s + f.size, 0);
  const byExt = files.reduce<Record<string, { count: number; bytes: number }>>((acc, f) => {
    const ext = getExtension(f.name) || '(none)';
    if (!acc[ext]) acc[ext] = { count: 0, bytes: 0 };
    acc[ext].count++;
    acc[ext].bytes += f.size;
    return acc;
  }, {});
  const sortedExts = Object.entries(byExt).sort((a, b) => b[1].bytes - a[1].bytes);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop multiple label="Drop multiple files to analyze space usage by file and extension" onFiles={(a) => setFiles((p) => [...p, ...a])} />
      {files.length > 0 && (
        <>
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">Files</div><div className="stat-cell-value">{files.length}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Total Size</div><div className="stat-cell-value">{formatBytes(totalBytes)}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">File Types</div><div className="stat-cell-value">{sortedExts.length}</div></div>
          </div>
          <div className="sxi-table-wrap">
            <table className="sxi-table">
              <thead><tr><th>Extension</th><th>Count</th><th>Total Size</th><th>Share</th></tr></thead>
              <tbody>
                {sortedExts.map(([ext, info]) => (
                  <tr key={ext}>
                    <td className="mono" style={{ color: 'var(--text-main)' }}>{ext}</td>
                    <td className="mono">{info.count}</td>
                    <td className="mono">{formatBytes(info.bytes)}</td>
                    <td className="mono">{totalBytes ? ((info.bytes / totalBytes) * 100).toFixed(1) : '0.0'}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

// 3. DICEWARE PASSPHRASE & NUMERIC PIN GENERATOR
const WORDLIST = [
  'orbit', 'cobalt', 'vector', 'quartz', 'cipher', 'photon', 'matrix', 'aurora', 'zenith', 'falcon',
  'prism', 'nebula', 'carbon', 'vertex', 'signal', 'beacon', 'timber', 'glacier', 'summit', 'velvet',
  'harbor', 'canyon', 'compass', 'lantern', 'anchor', 'copper', 'marble', 'horizon', 'saturn', 'voyage',
  'pulse', 'kernel', 'cipher', 'bridge', 'silver', 'meadow', 'forest', 'island', 'rocket', 'planet',
  'thunder', 'crystal', 'phoenix', 'meteor', 'obsidian', 'sapphire', 'emerald', 'titanium', 'mercury', 'solstice'
];

export function PassphrasePinStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const isPin = tool.id === 'pin-generator';
  const [words, setWords] = useState(5);
  const [digits, setDigits] = useState(6);
  const [sep, setSep] = useState('-');
  const [cap, setCap] = useState(true);
  const [list, setList] = useState<string[]>([]);

  const gen = () => {
    const out: string[] = [];
    for (let c = 0; c < 6; c++) {
      if (isPin) {
        const r = crypto.getRandomValues(new Uint32Array(digits));
        out.push(Array.from(r).map((x) => x % 10).join(''));
      } else {
        const r = crypto.getRandomValues(new Uint32Array(words));
        out.push(
          Array.from(r)
            .map((x) => {
              const w = WORDLIST[x % WORDLIST.length];
              return cap ? w[0].toUpperCase() + w.slice(1) : w;
            })
            .join(sep)
        );
      }
    }
    setList(out);
  };

  useEffect(() => { gen(); }, [isPin, words, digits, sep, cap]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        {isPin ? (
          <div className="field-group" style={{ flex: 1 }}>
            <label className="field-label"><span>PIN Length</span><span>{digits} digits</span></label>
            <input type="range" className="sxi-range" min={4} max={12} value={digits} onChange={(e) => setDigits(Number(e.target.value))} />
          </div>
        ) : (
          <div className="toolbar-row" style={{ flex: 1 }}>
            <div className="field-group" style={{ minWidth: 180 }}>
              <label className="field-label"><span>Words</span><span>{words}</span></label>
              <input type="range" className="sxi-range" min={3} max={10} value={words} onChange={(e) => setWords(Number(e.target.value))} />
            </div>
            <input className="sxi-input mono" style={{ width: 64 }} value={sep} onChange={(e) => setSep(e.target.value)} title="Separator" />
            <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}><input type="checkbox" checked={cap} onChange={(e) => setCap(e.target.checked)} /> Capitalize</label>
          </div>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={gen}><RefreshCw size={13} /> Regenerate</button>
      </div>
      <div className="file-list">
        {list.map((item, i) => (
          <div key={i} className="file-row">
            <span className="mono" style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{item}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(item); showToast('Copied'); }}><Copy size={12} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 4. TEMPERATURE CONVERTER (°C / °F / K / °R)
export function TemperatureStudio() {
  const [val, setVal] = useState(25);
  const [unit, setUnit] = useState<'C' | 'F' | 'K'>('C');
  const c = unit === 'C' ? val : unit === 'F' ? ((val - 32) * 5) / 9 : val - 273.15;
  const f = (c * 9) / 5 + 32;
  const k = c + 273.15;
  const r = (c + 273.15) * 1.8;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Temperature Value</label><input type="number" className="sxi-input mono" value={val} onChange={(e) => setVal(Number(e.target.value))} /></div>
        <div className="field-group">
          <label className="field-label">Input Scale</label>
          <select className="sxi-select" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
            <option value="C">Celsius (°C)</option>
            <option value="F">Fahrenheit (°F)</option>
            <option value="K">Kelvin (K)</option>
          </select>
        </div>
      </div>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Celsius</div><div className="stat-cell-value">{c.toFixed(2)} °C</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Fahrenheit</div><div className="stat-cell-value">{f.toFixed(2)} °F</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Kelvin</div><div className="stat-cell-value">{k.toFixed(2)} K</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Rankine</div><div className="stat-cell-value">{r.toFixed(2)} °R</div></div>
      </div>
    </div>
  );
}

// 5. CALORIE / TDEE, FUEL COST, ELECTRICITY COST & RUNNING PACE CALCULATORS
export function LifestyleDedicatedStudio({ tool }: { tool: RawToolEntry }) {
  const [distKm, setDistKm] = useState(10);
  const [mins, setMins] = useState(50);
  const [watts, setWatts] = useState(450);
  const [hoursDay, setHoursDay] = useState(6);
  const [kwhRate, setKwhRate] = useState(0.16);
  const [lPer100, setLPer100] = useState(7.5);
  const [fuelPrice, setFuelPrice] = useState(1.45);
  const [age, setAge] = useState(27);
  const [kg, setKg] = useState(72);
  const [cm, setCm] = useState(176);
  const [act, setAct] = useState(1.55);

  if (tool.id === 'electricity-cost-calculator') {
    const kwhDay = (watts * hoursDay) / 1000;
    const costDay = kwhDay * kwhRate;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Power (Watts)</label><input type="number" className="sxi-input mono" value={watts} onChange={(e) => setWatts(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Hours / Day</label><input type="number" className="sxi-input mono" value={hoursDay} onChange={(e) => setHoursDay(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Rate ($/kWh)</label><input type="number" step="0.01" className="sxi-input mono" value={kwhRate} onChange={(e) => setKwhRate(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Daily Usage</div><div className="stat-cell-value">{kwhDay.toFixed(2)} kWh</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Daily Cost</div><div className="stat-cell-value">${costDay.toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Monthly (30d)</div><div className="stat-cell-value">${(costDay * 30).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Yearly</div><div className="stat-cell-value">${(costDay * 365).toFixed(2)}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id === 'fuel-cost-calculator') {
    const liters = (distKm / 100) * lPer100;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Trip Distance (km)</label><input type="number" className="sxi-input mono" value={distKm} onChange={(e) => setDistKm(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Consumption (L/100km)</label><input type="number" step="0.1" className="sxi-input mono" value={lPer100} onChange={(e) => setLPer100(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Fuel Price ($/L)</label><input type="number" step="0.05" className="sxi-input mono" value={fuelPrice} onChange={(e) => setFuelPrice(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Fuel Needed</div><div className="stat-cell-value">{liters.toFixed(2)} L</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Total Trip Cost</div><div className="stat-cell-value">${(liters * fuelPrice).toFixed(2)}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Cost / km</div><div className="stat-cell-value">${distKm ? ((liters * fuelPrice) / distKm).toFixed(3) : '0'}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id === 'pace-calculator') {
    const paceKm = distKm > 0 ? mins / distKm : 0;
    const speedKmh = mins > 0 ? (distKm / mins) * 60 : 0;
    const fmtPace = (p: number) => `${Math.floor(p)}:${String(Math.round((p % 1) * 60)).padStart(2, '0')}`;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Distance (km)</label><input type="number" step="0.1" className="sxi-input mono" value={distKm} onChange={(e) => setDistKm(Number(e.target.value))} /></div>
          <div className="field-group"><label className="field-label">Total Time (minutes)</label><input type="number" className="sxi-input mono" value={mins} onChange={(e) => setMins(Number(e.target.value))} /></div>
        </div>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Pace / km</div><div className="stat-cell-value">{fmtPace(paceKm)} min/km</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Pace / mile</div><div className="stat-cell-value">{fmtPace(paceKm * 1.60934)} min/mi</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Speed</div><div className="stat-cell-value">{speedKmh.toFixed(2)} km/h</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Est. Half Marathon</div><div className="stat-cell-value">{Math.round(paceKm * 21.0975)} min</div></div>
        </div>
      </div>
    );
  }

  // Calorie / TDEE Calculator (Mifflin-St Jeor)
  const bmr = 10 * kg + 6.25 * cm - 5 * age + 5;
  const tdee = bmr * act;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">Age</label><input type="number" className="sxi-input mono" value={age} onChange={(e) => setAge(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Weight (kg)</label><input type="number" className="sxi-input mono" value={kg} onChange={(e) => setKg(Number(e.target.value))} /></div>
        <div className="field-group"><label className="field-label">Height (cm)</label><input type="number" className="sxi-input mono" value={cm} onChange={(e) => setCm(Number(e.target.value))} /></div>
      </div>
      <select className="sxi-select" value={act} onChange={(e) => setAct(Number(e.target.value))}>
        <option value={1.2}>Sedentary (1.2×)</option>
        <option value={1.375}>Light Exercise (1.375×)</option>
        <option value={1.55}>Moderate Exercise (1.55×)</option>
        <option value={1.725}>Heavy Exercise (1.725×)</option>
      </select>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">BMR</div><div className="stat-cell-value">{Math.round(bmr)} kcal</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Maintain (TDEE)</div><div className="stat-cell-value" style={{ color: 'var(--accent-blue-ink)' }}>{Math.round(tdee)} kcal</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Cut (-500)</div><div className="stat-cell-value">{Math.round(tdee - 500)} kcal</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Lean Bulk (+300)</div><div className="stat-cell-value">{Math.round(tdee + 300)} kcal</div></div>
      </div>
    </div>
  );
}
