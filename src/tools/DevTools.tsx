import { useEffect, useMemo, useState } from 'react';
import yaml from 'js-yaml';
import Papa from 'papaparse';
import { diffLines, diffWords } from 'diff';
import { Copy, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { copyToClipboard, downloadText, readFileAsDataURL } from '../utils/fileHelpers';

// 1. JSON & YAML STUDIO
export function JsonYamlTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [input, setInput] = useState('{\n  "project": "Project X",\n  "mode": "local-first",\n  "uploads": 0,\n  "engines": ["pdf", "image", "crypto", "media"]\n}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) staged.text().then(setInput).catch(() => {});
  }, [consumeStagedFile]);

  const parseAny = () => {
    try {
      return JSON.parse(input);
    } catch {
      return yaml.load(input);
    }
  };

  const runAction = (kind: 'pretty' | 'minify' | 'toYaml' | 'toJson') => {
    setError('');
    try {
      const obj = parseAny();
      if (kind === 'pretty') setOutput(JSON.stringify(obj, null, 2));
      else if (kind === 'minify') setOutput(JSON.stringify(obj));
      else if (kind === 'toYaml') setOutput(yaml.dump(obj, { indent: 2 }));
      else setOutput(JSON.stringify(obj, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON or YAML syntax.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => runAction('pretty')}>Format JSON</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => runAction('minify')}>Minify JSON</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => runAction('toYaml')}>Convert → YAML</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => runAction('toJson')}>YAML → JSON</button>
        {output && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied output'); }}>
            <Copy size={12} /> Copy
          </button>
        )}
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Input (JSON or YAML)</label>
          <textarea className="sxi-textarea" style={{ minHeight: 300 }} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Output</label>
          <textarea className="sxi-textarea" style={{ minHeight: 300 }} readOnly value={output} />
        </div>
      </div>
    </div>
  );
}

// 2. CSV / TSV <-> JSON
export function CsvJsonTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [input, setInput] = useState('name,category,status\nMerge PDF,pdf,ready\nImage Compressor,image,ready\nAES Encryptor,files,ready');
  const [output, setOutput] = useState('');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) staged.text().then(setInput).catch(() => {});
  }, [consumeStagedFile]);

  const csvToJson = () => {
    setError('');
    const parsed = Papa.parse<Record<string, unknown>>(input.trim(), { header: true, skipEmptyLines: true });
    if (parsed.errors.length) {
      setError(parsed.errors[0].message);
      return;
    }
    setRows(parsed.data);
    setOutput(JSON.stringify(parsed.data, null, 2));
  };

  const jsonToCsv = () => {
    setError('');
    try {
      const arr = JSON.parse(input);
      if (!Array.isArray(arr)) throw new Error('JSON must be an array of objects.');
      setRows(arr);
      setOutput(Papa.unparse(arr));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON array.');
    }
  };

  const headers = rows.length ? Object.keys(rows[0]) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={csvToJson}>CSV / TSV → JSON</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={jsonToCsv}>JSON → CSV</button>
        {output && (
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied'); }}>
              <Copy size={12} /> Copy
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadText(output, output.trim().startsWith('[') ? 'data.json' : 'data.csv')}>
              <Download size={12} /> Download
            </button>
          </>
        )}
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" style={{ minHeight: 220 }} value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea className="sxi-textarea" style={{ minHeight: 220 }} readOnly value={output} />
      </div>
      {headers.length > 0 && (
        <div className="sxi-table-wrap">
          <table className="sxi-table">
            <thead>
              <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.slice(0, 30).map((r, i) => (
                <tr key={i}>
                  {headers.map((h) => <td key={h} className="mono">{String(r[h] ?? '')}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// 3. BASE64 / URL / HEX / HTML ENCODER
export function EncoderTool({ defaultMode }: { defaultMode?: 'base64' | 'url' | 'hex' | 'html' } = {}) {
  const { consumeStagedFile, showToast } = useApp();
  const [mode, setMode] = useState<'base64' | 'url' | 'hex' | 'html'>(defaultMode || 'base64');
  const [input, setInput] = useState('Hello from Project X — zero uploads!');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultMode) setMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) {
      readFileAsDataURL(staged).then((url) => setOutput(url)).catch(() => {});
    }
  }, [consumeStagedFile]);

  const encode = () => {
    setError('');
    try {
      if (mode === 'base64') {
        const bytes = new TextEncoder().encode(input);
        setOutput(btoa(String.fromCharCode(...bytes)));
      } else if (mode === 'url') {
        setOutput(encodeURIComponent(input));
      } else if (mode === 'hex') {
        setOutput(
          Array.from(new TextEncoder().encode(input))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join(' ')
        );
      } else {
        setOutput(
          input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
        );
      }
    } catch {
      setError('Encoding failed.');
    }
  };

  const decode = () => {
    setError('');
    try {
      if (mode === 'base64') {
        const bin = atob(input.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setOutput(new TextDecoder().decode(bytes));
      } else if (mode === 'url') {
        setOutput(decodeURIComponent(input));
      } else if (mode === 'hex') {
        const clean = input.replace(/[^0-9a-fA-F]/g, '');
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
        setOutput(new TextDecoder().decode(bytes));
      } else {
        const ta = document.createElement('textarea');
        ta.innerHTML = input;
        setOutput(ta.value);
      }
    } catch {
      setError('Decoding failed — invalid input format.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        <div className="toolbar-row">
          {(['base64', 'url', 'hex', 'html'] as const).map((m) => (
            <button key={m} type="button" className={`tab-btn ${mode === m ? 'is-active' : ''}`} onClick={() => setMode(m)}>
              {m.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="toolbar-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={encode}>Encode</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={decode}>Decode</button>
          {output && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied'); }}>
              <Copy size={12} /> Copy
            </button>
          )}
        </div>
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text…" />
        <textarea className="sxi-textarea" readOnly value={output} placeholder="Result appears here…" />
      </div>
    </div>
  );
}

// 4. JWT TOKEN DEBUGGER
export function JwtDecoderTool() {
  const [token, setToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzAxIiwibmFtZSI6IlByb2plY3QgWCIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczNTY4OTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.signature_placeholder'
  );

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length < 2) return { error: 'A JWT must have at least Header and Payload separated by dots.' };
    const b64url = (s: string) => {
      const padded = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))));
    };
    try {
      const header = b64url(parts[0]);
      const payload = b64url(parts[1]);
      return { header, payload, sig: parts[2] || '' };
    } catch {
      return { error: 'Could not decode Base64URL JSON segments.' };
    }
  }, [token]);

  const expInfo = useMemo(() => {
    if (!('payload' in decoded) || !decoded.payload?.exp) return null;
    const ms = Number(decoded.payload.exp) * 1000;
    const expired = Date.now() > ms;
    return { date: new Date(ms).toUTCString(), expired };
  }, [decoded]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">Encoded JWT (decoded strictly in browser memory)</label>
        <textarea className="sxi-textarea" style={{ minHeight: 90 }} value={token} onChange={(e) => setToken(e.target.value)} />
      </div>
      {'error' in decoded ? (
        <div className="sxi-alert is-error">{decoded.error}</div>
      ) : (
        <>
          {expInfo && (
            <div className={`sxi-alert ${expInfo.expired ? 'is-error' : 'is-ok'}`}>
              {expInfo.expired ? 'Expired' : 'Active'} · exp: {expInfo.date}
            </div>
          )}
          <div className="panel-grid-2">
            <div className="panel-box">
              <div className="field-label" style={{ marginBottom: '0.5rem' }}>Header</div>
              <pre className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', overflowX: 'auto' }}>
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>
            <div className="panel-box">
              <div className="field-label" style={{ marginBottom: '0.5rem' }}>Payload Claims</div>
              <pre className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', overflowX: 'auto' }}>
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const REGEX_PATTERNS = [
  ['Email', '([a-z0-9._%+-]+)@([a-z0-9.-]+\\.[a-z]{2,})'],
  ['URL', 'https?:\\/\\/[^\\s"\'<>]+'],
  ['IPv4', '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b'],
  ['ISO Date', '\\b\\d{4}-\\d{2}-\\d{2}\\b'],
  ['Hex Color', '#(?:[0-9a-fA-F]{3}){1,2}\\b'],
  ['SemVer', '\\b\\d+\\.\\d+\\.\\d+(?:-[\\w.]+)?\\b'],
  ['Slug', '^[a-z0-9]+(?:-[a-z0-9]+)*$']
];

// 5. REGEX TESTER & REPLACER
export function RegexTesterTool() {
  const [pattern, setPattern] = useState(REGEX_PATTERNS[0][1]);
  const [flags, setFlags] = useState('gi');
  const [sample, setSample] = useState('Contact ops@example.com or visit https://example.com on 2027-01-01 (v2.1.0, #2563eb).');
  const [replacement, setReplacement] = useState('$1 [at] $2');

  const result = useMemo(() => {
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches = Array.from(sample.matchAll(re)).map((m) => ({
        full: m[0],
        index: m.index ?? 0,
        groups: m.slice(1)
      }));
      const replaced = sample.replace(new RegExp(pattern, flags), replacement);
      return { matches, replaced, error: '' };
    } catch (err) {
      return { matches: [], replaced: '', error: err instanceof Error ? err.message : 'Invalid regex' };
    }
  }, [pattern, flags, sample, replacement]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        {REGEX_PATTERNS.map(([lbl, pat]) => (
          <button key={lbl} type="button" className="btn btn-secondary btn-sm" onClick={() => setPattern(pat)}>{lbl}</button>
        ))}
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Regular Expression Pattern</label>
          <input className="sxi-input mono" value={pattern} onChange={(e) => setPattern(e.target.value)} />
        </div>
        <div className="panel-grid-2">
          <div className="field-group">
            <label className="field-label">Flags</label>
            <input className="sxi-input mono" value={flags} onChange={(e) => setFlags(e.target.value)} />
          </div>
          <div className="field-group">
            <label className="field-label">Replacement</label>
            <input className="sxi-input mono" value={replacement} onChange={(e) => setReplacement(e.target.value)} />
          </div>
        </div>
      </div>
      {result.error && <div className="sxi-alert is-error">{result.error}</div>}
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Test Input</label>
          <textarea className="sxi-textarea" value={sample} onChange={(e) => setSample(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Replace Preview</label>
          <textarea className="sxi-textarea" readOnly value={result.replaced} />
        </div>
      </div>
      <div className="panel-box">
        <div className="field-label" style={{ marginBottom: '0.5rem' }}>Matches ({result.matches.length})</div>
        {result.matches.length === 0 ? (
          <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No matches</div>
        ) : (
          <div className="file-list">
            {result.matches.map((m, i) => (
              <div key={i} className="file-row">
                <span className="mono" style={{ color: 'var(--text-main)' }}>
                  #{i + 1} [{m.index}]: {m.full}
                </span>
                <span className="file-row-meta">
                  {m.groups.length ? `Groups: ${m.groups.map((g, gi) => `$${gi + 1}=${g}`).join(', ')}` : 'no groups'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 6. TEXT & CODE DIFF
export function TextDiffTool() {
  const [left, setLeft] = useState('server_uploads = true\ntheme = "default"\nmax_file_mb = 25\n');
  const [right, setRight] = useState('server_uploads = false\ntheme = "dark"\nmax_file_mb = 0 // unlimited local\noffline_pwa = true\n');
  const [granularity, setGranularity] = useState<'lines' | 'words'>('lines');

  const parts = useMemo(
    () => (granularity === 'lines' ? diffLines(left, right) : diffWords(left, right)),
    [left, right, granularity]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className={`tab-btn ${granularity === 'lines' ? 'is-active' : ''}`} onClick={() => setGranularity('lines')}>
          Line Diff
        </button>
        <button type="button" className={`tab-btn ${granularity === 'words' ? 'is-active' : ''}`} onClick={() => setGranularity('words')}>
          Word Diff
        </button>
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Original</label>
          <textarea className="sxi-textarea" value={left} onChange={(e) => setLeft(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Modified</label>
          <textarea className="sxi-textarea" value={right} onChange={(e) => setRight(e.target.value)} />
        </div>
      </div>
      <div className="panel-box mono" style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
        {parts.map((part, i) => (
          <span
            key={i}
            style={{
              background: part.added ? 'rgba(34,197,94,0.18)' : part.removed ? 'rgba(239,68,68,0.18)' : 'transparent',
              color: part.added ? 'var(--accent-green)' : part.removed ? 'var(--accent-red)' : 'var(--text-body)',
              textDecoration: part.removed ? 'line-through' : 'none'
            }}
          >
            {part.value}
          </span>
        ))}
      </div>
    </div>
  );
}

// 7. IPv4 CIDR SUBNET CALCULATOR
export function CidrCalcTool() {
  const [cidr, setCidr] = useState('192.168.10.42/24');

  const calc = useMemo(() => {
    const m = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!m) return { error: 'Enter valid IPv4 CIDR notation like 10.0.0.1/24' };
    const octs = m.slice(1, 5).map(Number);
    const prefix = Number(m[5]);
    if (octs.some((o) => o > 255) || prefix > 32) return { error: 'Octets must be 0–255 and prefix 0–32.' };

    const ipInt = (((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0);
    const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const wildcardInt = (~maskInt) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | wildcardInt) >>> 0;
    const totalHosts = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
    const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

    return {
      network: toIp(netInt),
      broadcast: toIp(bcastInt),
      mask: toIp(maskInt),
      wildcard: toIp(wildcardInt),
      firstUsable: prefix >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0),
      lastUsable: prefix >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0),
      totalHosts: totalHosts.toLocaleString(),
      usable: usable.toLocaleString(),
      binaryMask: maskInt.toString(2).padStart(32, '0').match(/.{8}/g)?.join('.') || ''
    };
  }, [cidr]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">IPv4 Address / Prefix</label>
        <input className="sxi-input mono" value={cidr} onChange={(e) => setCidr(e.target.value)} />
      </div>
      {'error' in calc ? (
        <div className="sxi-alert is-error">{calc.error}</div>
      ) : (
        <div className="stat-strip">
          {[
            ['Network Address', calc.network],
            ['Broadcast Address', calc.broadcast],
            ['Subnet Mask', calc.mask],
            ['Wildcard Mask', calc.wildcard],
            ['First Usable IP', calc.firstUsable],
            ['Last Usable IP', calc.lastUsable],
            ['Usable Hosts', calc.usable],
            ['Total Addresses', calc.totalHosts]
          ].map(([k, v]) => (
            <div key={k} className="stat-cell">
              <div className="stat-cell-label">{k}</div>
              <div className="stat-cell-value" style={{ fontSize: '0.88rem' }}>{v}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 8. EPOCH & CRON INSPECTOR
export function EpochCronTool() {
  const [epoch, setEpoch] = useState(String(Math.floor(Date.now() / 1000)));
  const [cron, setCron] = useState('*/15 9-17 * * 1-5');

  const dateInfo = useMemo(() => {
    const n = Number(epoch.trim());
    if (!Number.isFinite(n)) return null;
    const ms = Math.abs(n) < 1e12 ? n * 1000 : n;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return {
      iso: d.toISOString(),
      utc: d.toUTCString(),
      local: d.toLocaleString(),
      seconds: Math.floor(ms / 1000),
      millis: Math.floor(ms)
    };
  }, [epoch]);

  const cronSummary = useMemo(() => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return 'Standard cron requires 5 space-separated fields: min hour dom month dow.';
    const [min, hr, dom, mon, dow] = parts;
    const explain = (v: string, unit: string) => {
      if (v === '*') return `every ${unit}`;
      if (v.startsWith('*/')) return `every ${v.slice(2)} ${unit}s`;
      return `${unit} ${v}`;
    };
    return `Runs at ${explain(min, 'minute')}, ${explain(hr, 'hour')}, ${explain(dom, 'day-of-month')}, ${explain(mon, 'month')}, ${explain(dow, 'day-of-week')}.`;
  }, [cron]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div className="toolbar-between">
          <div className="field-label">Unix Epoch Converter (Seconds or Milliseconds)</div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEpoch(String(Math.floor(Date.now() / 1000)))}>
            Set Now
          </button>
        </div>
        <input className="sxi-input mono" value={epoch} onChange={(e) => setEpoch(e.target.value)} />
        {dateInfo && (
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">ISO 8601</div><div className="stat-cell-value" style={{ fontSize: '0.8rem' }}>{dateInfo.iso}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">UTC</div><div className="stat-cell-value" style={{ fontSize: '0.8rem' }}>{dateInfo.utc}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Local Time</div><div className="stat-cell-value" style={{ fontSize: '0.8rem' }}>{dateInfo.local}</div></div>
          </div>
        )}
      </div>

      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="field-label">5-Field Cron Expression Explainer</div>
        <input className="sxi-input mono" value={cron} onChange={(e) => setCron(e.target.value)} />
        <div className="sxi-alert is-ok">{cronSummary}</div>
      </div>
    </div>
  );
}
