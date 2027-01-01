import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { ChevronDown, ChevronRight, Copy, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, downloadText } from '../../utils/fileHelpers';

// 1. INTERACTIVE COLLAPSIBLE JSON TREE EXPLORER
function JsonNode({ name, value, path, depth, onCopyPath }: { name?: string; value: unknown; path: string; depth: number; onCopyPath: (p: string) => void }) {
  const [open, setOpen] = useState(depth < 2);
  const isArr = Array.isArray(value);
  const isObj = value !== null && typeof value === 'object';

  if (!isObj) {
    const color =
      typeof value === 'string' ? '#a1a1aa' : typeof value === 'number' ? '#f87171' : typeof value === 'boolean' ? '#60a5fa' : '#71717a';
    return (
      <div className="mono" style={{ paddingLeft: depth * 16, fontSize: '0.78rem', lineHeight: 1.6 }}>
        {name !== undefined && (
          <button type="button" onClick={() => onCopyPath(path)} style={{ background: 'none', border: 'none', color: '#93c5fd', marginRight: 6 }} title={`Copy path: ${path}`}>
            &quot;{name}&quot;:
          </button>
        )}
        <span style={{ color }}>{JSON.stringify(value)}</span>
      </div>
    );
  }

  const entries = isArr
    ? (value as unknown[]).map((v, i) => [String(i), v] as [string, unknown])
    : Object.entries(value as Record<string, unknown>);

  return (
    <div style={{ paddingLeft: depth * 14 }}>
      <div className="mono" style={{ fontSize: '0.78rem', lineHeight: 1.65, display: 'flex', alignItems: 'center', gap: 4 }}>
        <button type="button" onClick={() => setOpen((o) => !o)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'inline-flex' }}>
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        </button>
        {name !== undefined && (
          <button type="button" onClick={() => onCopyPath(path)} style={{ background: 'none', border: 'none', color: '#93c5fd' }} title={`Copy path: ${path}`}>
            &quot;{name}&quot;:
          </button>
        )}
        <span style={{ color: 'var(--text-muted)' }}>
          {isArr ? `Array[${entries.length}]` : `Object{${entries.length}}`}
        </span>
      </div>
      {open &&
        entries.map(([k, v]) => (
          <JsonNode
            key={k}
            name={isArr ? undefined : k}
            value={v}
            path={isArr ? `${path}[${k}]` : `${path}.${k}`}
            depth={depth + 1}
            onCopyPath={onCopyPath}
          />
        ))}
    </div>
  );
}

export function JsonTreeViewerStudio() {
  const { showToast } = useApp();
  const [raw, setRaw] = useState(
    '{\n  "platform": "Project X",\n  "version": 2,\n  "localOnly": true,\n  "stats": { "tools": 552, "categories": 12, "languages": 28 },\n  "engines": ["pdf-aes256", "canvas-photo", "web-audio", "web-crypto"]\n}'
  );

  const parsed = useMemo(() => {
    try {
      return { ok: true as const, data: JSON.parse(raw) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [raw]);

  return (
    <div className="panel-grid-2">
      <div className="field-group">
        <label className="field-label">JSON Source</label>
        <textarea className="sxi-textarea" style={{ minHeight: 340 }} value={raw} onChange={(e) => setRaw(e.target.value)} />
      </div>
      <div className="field-group">
        <label className="field-label">Interactive Tree (click any key to copy JSONPath)</label>
        <div className="panel-box" style={{ minHeight: 340, maxHeight: 480, overflowY: 'auto' }}>
          {!parsed.ok ? (
            <div className="sxi-alert is-error">{parsed.error}</div>
          ) : (
            <JsonNode
              value={parsed.data}
              path="$"
              depth={0}
              onCopyPath={async (p) => { await copyToClipboard(p); showToast(`Copied ${p}`); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// 2. CSV COLUMN SPLITTER, MERGER & PROFILER
export function CsvColumnToolsStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [csv, setCsv] = useState('full_name,city,country,revenue\nAarav Patel,Surat,India,1200\nMaya Chen,Austin,USA,2400\nLiam Ross,London,UK,1850');
  const [splitCol, setSplitCol] = useState('full_name');
  const [splitDelim, setSplitDelim] = useState(' ');
  const [mergeA, setMergeA] = useState('city');
  const [mergeB, setMergeB] = useState('country');
  const [mergeSep, setMergeSep] = useState(', ');

  const parsed = useMemo(() => Papa.parse<Record<string, string>>(csv.trim(), { header: true, skipEmptyLines: true }), [csv]);
  const cols = parsed.meta.fields || [];

  const doSplit = () => {
    const next = parsed.data.map((row) => {
      const parts = String(row[splitCol] || '').split(splitDelim);
      return { ...row, [`${splitCol}_1`]: parts[0] || '', [`${splitCol}_2`]: parts.slice(1).join(splitDelim) };
    });
    setCsv(Papa.unparse(next));
    showToast(`Split column "${splitCol}"`);
  };

  const doMerge = () => {
    const next = parsed.data.map((row) => ({
      ...row,
      [`${mergeA}_${mergeB}`]: `${row[mergeA] || ''}${mergeSep}${row[mergeB] || ''}`
    }));
    setCsv(Papa.unparse(next));
    showToast(`Merged "${mergeA}" + "${mergeB}"`);
  };

  const colStats = cols.map((c) => {
    const vals = parsed.data.map((r) => String(r[c] ?? '').trim());
    const nonEmpty = vals.filter(Boolean);
    const unique = new Set(nonEmpty).size;
    const numeric = nonEmpty.every((v) => !Number.isNaN(Number(v)));
    return { col: c, nonEmpty: nonEmpty.length, missing: vals.length - nonEmpty.length, unique, type: numeric ? 'Number' : 'Text' };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <span className="field-label">Split Column</span>
          <div className="toolbar-row">
            <select className="sxi-select" style={{ flex: 1 }} value={splitCol} onChange={(e) => setSplitCol(e.target.value)}>
              {cols.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input className="sxi-input mono" style={{ width: 64 }} value={splitDelim} onChange={(e) => setSplitDelim(e.target.value)} title="Delimiter" />
            <button type="button" className="btn btn-primary btn-sm" onClick={doSplit}>Split</button>
          </div>
        </div>
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <span className="field-label">Merge Two Columns</span>
          <div className="toolbar-row">
            <select className="sxi-select" style={{ flex: 1 }} value={mergeA} onChange={(e) => setMergeA(e.target.value)}>{cols.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <select className="sxi-select" style={{ flex: 1 }} value={mergeB} onChange={(e) => setMergeB(e.target.value)}>{cols.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <input className="sxi-input mono" style={{ width: 54 }} value={mergeSep} onChange={(e) => setMergeSep(e.target.value)} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={doMerge}>Merge</button>
          </div>
        </div>
      </div>

      <textarea className="sxi-textarea" style={{ minHeight: 150 }} value={csv} onChange={(e) => setCsv(e.target.value)} />

      <div className="sxi-table-wrap">
        <table className="sxi-table">
          <thead><tr><th>Column ({tool.name})</th><th>Detected Type</th><th>Filled</th><th>Missing</th><th>Unique</th></tr></thead>
          <tbody>
            {colStats.map((s) => (
              <tr key={s.col}><td className="mono" style={{ color: 'var(--text-main)' }}>{s.col}</td><td className="mono">{s.type}</td><td className="mono">{s.nonEmpty}</td><td className="mono">{s.missing}</td><td className="mono">{s.unique}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { downloadText(csv, 'processed.csv', 'text/csv'); showToast('Downloaded CSV'); }}><Download size={13} /> Download CSV</button>
      </div>
    </div>
  );
}

// 3. DURATION & TIME ARITHMETIC CALCULATOR
export function DurationCalcStudio() {
  const [input, setInput] = useState('1h 30m\n2:15:40\n45m 20s');
  const parseLineSecs = (line: string): number => {
    const t = line.trim().toLowerCase();
    if (!t) return 0;
    const sign = t.startsWith('-') ? -1 : 1;
    const clean = t.replace(/^[+-]/, '').trim();
    if (/^\d+:\d+(:\d+)?$/.test(clean)) {
      const p = clean.split(':').map(Number);
      return sign * (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]);
    }
    let total = 0;
    for (const m of clean.matchAll(/(\d+(?:\.\d+)?)\s*(d|h|hr|hrs|m|min|mins|s|sec|secs)/g)) {
      const v = Number(m[1]), u = m[2];
      if (u === 'd') total += v * 86400;
      else if (u.startsWith('h')) total += v * 3600;
      else if (u.startsWith('m')) total += v * 60;
      else total += v;
    }
    return sign * total;
  };

  const totalSec = input.split('\n').reduce((acc, ln) => acc + parseLineSecs(ln), 0);
  const abs = Math.abs(Math.round(totalSec));
  const h = Math.floor(abs / 3600), m = Math.floor((abs % 3600) / 60), s = abs % 60;
  const sign = totalSec < 0 ? '-' : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">Durations (one per line — supports 1h 30m, 02:15:40, -15m)</label>
        <textarea className="sxi-textarea" style={{ minHeight: 140 }} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">HH:MM:SS</div><div className="stat-cell-value">{sign}{String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">ISO 8601</div><div className="stat-cell-value">{sign}PT{h}H{m}M{s}S</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Hours</div><div className="stat-cell-value">{(totalSec / 3600).toFixed(3)} h</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Total Seconds</div><div className="stat-cell-value">{Math.round(totalSec).toLocaleString()} s</div></div>
      </div>
    </div>
  );
}
