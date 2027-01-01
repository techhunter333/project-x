import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Copy, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, downloadText } from '../../utils/fileHelpers';

// 1. JSON POWER STUDIO (TS interfaces, SQL, Schema, Flatten/Unflatten, Sort Keys, Escape, Path)
function sortObjKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortObjKeys);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    Object.keys(v as Record<string, unknown>).sort().forEach((k) => {
      out[k] = sortObjKeys((v as Record<string, unknown>)[k]);
    });
    return out;
  }
  return v;
}

function flattenObj(obj: Record<string, unknown>, prefix = '', res: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flattenObj(v as Record<string, unknown>, key, res);
    else res[key] = v;
  }
  return res;
}

function unflattenObj(obj: Record<string, unknown>): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const parts = k.split('.');
    let cur = root;
    parts.forEach((p, idx) => {
      if (idx === parts.length - 1) cur[p] = v;
      else {
        if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
        cur = cur[p] as Record<string, unknown>;
      }
    });
  }
  return root;
}

function jsonToTs(obj: unknown, rootName = 'RootObject'): string {
  const sample = Array.isArray(obj) ? obj[0] : obj;
  if (!sample || typeof sample !== 'object') return `export type ${rootName} = ${typeof sample};`;
  const lines = [`export interface ${rootName} {`];
  for (const [k, v] of Object.entries(sample as Record<string, unknown>)) {
    const t = v === null ? 'null' : Array.isArray(v) ? `${v.length ? typeof v[0] : 'unknown'}[]` : typeof v === 'object' ? 'Record<string, unknown>' : typeof v;
    lines.push(`  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${t};`);
  }
  lines.push('}');
  return lines.join('\n');
}

function jsonToSchema(obj: unknown): Record<string, unknown> {
  if (Array.isArray(obj)) return { type: 'array', items: obj.length ? jsonToSchema(obj[0]) : {} };
  if (obj === null) return { type: 'null' };
  if (typeof obj === 'object') {
    const props: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) props[k] = jsonToSchema(v);
    return { $schema: 'https://json-schema.org/draft-07/schema#', type: 'object', properties: props, required: Object.keys(props) };
  }
  return { type: typeof obj };
}

export function JsonPowerStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [input, setInput] = useState('{\n  "user": { "name": "Jaimin", "role": "QA" },\n  "active": true,\n  "tools": 552\n}');
  const [pathExpr, setPathExpr] = useState('user.name');
  const [mode, setMode] = useState<string>(tool.id);

  const output = useMemo(() => {
    try {
      if (mode === 'json-escape') return JSON.stringify(input);
      if (mode === 'json-unescape') return String(JSON.parse(input));
      const parsed = JSON.parse(input);
      if (mode === 'json-to-typescript') return jsonToTs(parsed);
      if (mode === 'json-schema') return JSON.stringify(jsonToSchema(parsed), null, 2);
      if (mode === 'json-sort-keys') return JSON.stringify(sortObjKeys(parsed), null, 2);
      if (mode === 'json-flatten') return JSON.stringify(flattenObj(parsed), null, 2);
      if (mode === 'json-unflatten') return JSON.stringify(unflattenObj(parsed), null, 2);
      if (mode === 'json-minifier') return JSON.stringify(parsed);
      if (mode === 'json-to-sql') {
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const cols = Object.keys(arr[0] || {});
        return arr
          .map((row) => `INSERT INTO records (${cols.join(', ')}) VALUES (${cols.map((c) => JSON.stringify((row as Record<string, unknown>)[c]).replace(/"/g, "'")).join(', ')});`)
          .join('\n');
      }
      if (mode === 'json-path') {
        const segs = pathExpr.replace(/^\$\.?/, '').split('.').filter(Boolean);
        let cur: unknown = parsed;
        for (const s of segs) cur = (cur as Record<string, unknown>)?.[s];
        return JSON.stringify(cur, null, 2) ?? 'undefined';
      }
      return JSON.stringify(parsed, null, 2);
    } catch (err) {
      return `Error: ${err instanceof Error ? err.message : 'Invalid JSON'}`;
    }
  }, [input, mode, pathExpr]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        <div className="toolbar-row">
          {[
            ['json-to-typescript', 'TypeScript'],
            ['json-schema', 'JSON Schema'],
            ['json-to-sql', 'SQL Insert'],
            ['json-sort-keys', 'Sort Keys'],
            ['json-flatten', 'Flatten'],
            ['json-unflatten', 'Unflatten'],
            ['json-path', 'JSON Path'],
            ['json-escape', 'Escape'],
            ['json-unescape', 'Unescape'],
            ['json-minifier', 'Minify']
          ].map(([id, lbl]) => (
            <button key={id} type="button" className={`tab-btn ${mode === id ? 'is-active' : ''}`} onClick={() => setMode(id)}>{lbl}</button>
          ))}
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied result'); }}><Copy size={12} /> Copy</button>
      </div>
      {mode === 'json-path' && (
        <input className="sxi-input mono" value={pathExpr} onChange={(e) => setPathExpr(e.target.value)} placeholder="e.g. user.name" />
      )}
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" style={{ minHeight: 280 }} value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea className="sxi-textarea" style={{ minHeight: 280 }} readOnly value={output} />
      </div>
    </div>
  );
}

// 2. SQL / XML / HTML / CSS FORMATTER & MINIFIER
export function CodeFormatStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const isSql = tool.id.includes('sql');
  const isXml = tool.id.includes('xml');
  const isCss = tool.id.includes('css');
  const [input, setInput] = useState(
    isSql
      ? 'select id, name, email from users where active = true order by created_at desc limit 20;'
      : isXml
        ? '<project><name>Project X</name><tools count="552"><local>true</local></tools></project>'
        : isCss
          ? '.card{background:#000;color:#fff;border:1px solid #222;padding:16px;}'
          : '<div class="hero"><h1>Project X</h1><p>Zero uploads</p></div>'
  );
  const [out, setOut] = useState('');

  const format = () => {
    if (isSql) {
      if (tool.id === 'sql-in-clause') {
        const vals = input.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
        setOut(`IN (${vals.map((v) => `'${v.replace(/'/g, "''")}'`).join(', ')})`);
        return;
      }
      setOut(
        input
          .replace(/\s+/g, ' ')
          .replace(/\b(SELECT|FROM|WHERE|JOIN|LEFT JOIN|INNER JOIN|GROUP BY|ORDER BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET)\b/gi, (m) => `\n${m.toUpperCase()}`)
          .trim()
      );
    } else if (isCss) {
      setOut(input.replace(/\{/g, ' {\n  ').replace(/;/g, ';\n  ').replace(/\s+\}/g, '\n}\n').trim());
    } else {
      // XML / HTML pretty indent
      let pad = 0;
      const tokens = input.replace(/>\s*</g, '>\n<').split('\n');
      setOut(
        tokens
          .map((line) => {
            const t = line.trim();
            if (/^<\//.test(t)) pad = Math.max(0, pad - 1);
            const res = '  '.repeat(pad) + t;
            if (/^<[^!?/][^>]*[^/]>$/.test(t) && !t.includes('</')) pad++;
            return res;
          })
          .join('\n')
      );
    }
  };

  const minify = () => {
    setOut(input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={format}>Format / Prettify</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={minify}>Minify</button>
        {out && <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(out); showToast('Copied'); }}><Copy size={12} /> Copy</button>}
      </div>
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" style={{ minHeight: 260 }} value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea className="sxi-textarea" style={{ minHeight: 260 }} readOnly value={out} />
      </div>
    </div>
  );
}

// 3. CSV CHART, DEDUPE, ANALYZER & SQL GENERATOR
export function CsvPowerStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [csv, setCsv] = useState('category,tools\nImages,101\nPDF,64\nData,38\nDeveloper,134\nText,69\nDesign,45\nMedia,41');
  const [filterQ, setFilterQ] = useState('');

  const parsed = useMemo(() => {
    const res = Papa.parse<Record<string, string>>(csv.trim(), { header: true, skipEmptyLines: true });
    const cols = res.meta.fields || [];
    let rows = res.data;
    if (filterQ.trim()) {
      const q = filterQ.toLowerCase();
      rows = rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)));
    }
    return { cols, rows };
  }, [csv, filterQ]);

  const dedupe = () => {
    const seen = new Set<string>();
    const unique = parsed.rows.filter((r) => {
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    setCsv(Papa.unparse(unique));
    showToast(`Deduplicated to ${unique.length} unique rows`);
  };

  const toSql = () => {
    const cols = parsed.cols;
    const sql = parsed.rows
      .map((r) => `INSERT INTO dataset (${cols.join(', ')}) VALUES (${cols.map((c) => `'${String(r[c] ?? '').replace(/'/g, "''")}'`).join(', ')});`)
      .join('\n');
    downloadText(sql, 'dataset.sql');
    showToast('Exported SQL INSERT script');
  };

  // Detect numeric column for bar chart
  const numCol = parsed.cols.find((c) => parsed.rows.every((r) => Number.isFinite(Number(r[c])))) || parsed.cols[1];
  const lblCol = parsed.cols[0];
  const maxVal = Math.max(1, ...parsed.rows.map((r) => Number(r[numCol]) || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        <div className="toolbar-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={dedupe}>Remove Duplicate Rows</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCsv(Papa.unparse(parsed.rows, { delimiter: '\t' }))}>Convert → TSV</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={toSql}><Download size={12} /> Export SQL</button>
        </div>
        <input className="sxi-input" style={{ maxWidth: 220, height: 32 }} value={filterQ} onChange={(e) => setFilterQ(e.target.value)} placeholder="Filter rows…" />
      </div>

      <textarea className="sxi-textarea" style={{ minHeight: 150 }} value={csv} onChange={(e) => setCsv(e.target.value)} />

      {(tool.id === 'csv-chart' || numCol) && parsed.rows.length > 0 && (
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.65rem' }}>Live Local Chart ({lblCol} vs {numCol})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {parsed.rows.slice(0, 14).map((r, i) => {
              const v = Number(r[numCol]) || 0;
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(72px, 110px) 1fr 48px', alignItems: 'center', gap: '0.6rem', fontSize: '0.76rem' }}>
                  <span className="mono" style={{ color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r[lblCol]}</span>
                  <div style={{ height: 16, background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
                    <div style={{ height: '100%', width: `${Math.max(2, (v / maxVal) * 100)}%`, background: 'var(--accent-blue)' }} />
                  </div>
                  <span className="mono" style={{ textAlign: 'right' }}>{v}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// 4. EXTENDED ENCODER (Base32, Morse, ROT13, Binary, Octal, ASCII, Number Bases)
const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---',
  '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', ' ': '/'
};

export function ExtendedEncoderStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [input, setInput] = useState(tool.id === 'number-base-converter' ? '2027' : 'Project X 2027');
  const [numBase, setNumBase] = useState(10);

  if (tool.id === 'number-base-converter') {
    const val = parseInt(input.trim(), numBase);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-2">
          <div className="field-group"><label className="field-label">Input Number</label><input className="sxi-input mono" value={input} onChange={(e) => setInput(e.target.value)} /></div>
          <div className="field-group">
            <label className="field-label">Input Base</label>
            <select className="sxi-select" value={numBase} onChange={(e) => setNumBase(Number(e.target.value))}>
              <option value={2}>Binary (Base 2)</option>
              <option value={8}>Octal (Base 8)</option>
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hexadecimal (Base 16)</option>
              <option value={36}>Base 36</option>
            </select>
          </div>
        </div>
        <div className="stat-strip">
          {[2, 8, 10, 16, 36].map((b) => (
            <div key={b} className="stat-cell">
              <div className="stat-cell-label">Base {b}</div>
              <div className="stat-cell-value" style={{ fontSize: '0.88rem' }}>{Number.isFinite(val) ? val.toString(b).toUpperCase() : 'Invalid'}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const bytes = Array.from(new TextEncoder().encode(input));
  const rot13 = input.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = String.fromCharCode(c.charCodeAt(0) + 13)).charCodeAt(0) ? c.charCodeAt(0) : c.charCodeAt(0) - 26));
  const morse = input.toUpperCase().split('').map((c) => MORSE[c] || '').filter(Boolean).join(' ');
  const binary = bytes.map((b) => b.toString(2).padStart(8, '0')).join(' ');
  const octal = bytes.map((b) => b.toString(8).padStart(3, '0')).join(' ');
  const ascii = bytes.join(' ');
  const unicode = Array.from(input).map((c) => `U+${(c.codePointAt(0) || 0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ');

  const rows = [
    ['ROT13', rot13],
    ['Morse Code', morse],
    ['Binary (8-bit)', binary],
    ['Octal', octal],
    ['ASCII / UTF-8 Decimal', ascii],
    ['Unicode Code Points', unicode]
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <textarea className="sxi-textarea" style={{ minHeight: 90 }} value={input} onChange={(e) => setInput(e.target.value)} />
      <div className="file-list">
        {rows.map(([label, val]) => (
          <div key={label} className="file-row">
            <div style={{ minWidth: 0 }}>
              <div className="field-label">{label}</div>
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{val}</div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(val); showToast(`Copied ${label}`); }}><Copy size={12} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. REAL WEB CRYPTO HS256 JWT GENERATOR
export function JwtGeneratorStudio() {
  const { showToast } = useApp();
  const [payload, setPayload] = useState('{\n  "sub": "user_42",\n  "name": "Project X",\n  "iat": 1735689600\n}');
  const [secret, setSecret] = useState('my-super-secret-signing-key');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const b64u = (bytes: Uint8Array) =>
    btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const sign = async () => {
    setError('');
    try {
      if (!secret) throw new Error('Enter a non-empty HS256 signing secret.');
      const parsed = JSON.parse(payload);
      const header = b64u(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
      const body = b64u(new TextEncoder().encode(JSON.stringify(parsed)));
      const data = `${header}.${body}`;
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
      setToken(`${data}.${b64u(sig)}`);
      showToast('Signed HS256 JWT locally');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON payload.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group"><label className="field-label">HS256 Signing Secret</label><input className="sxi-input mono" value={secret} onChange={(e) => setSecret(e.target.value)} /></div>
      <div className="field-group"><label className="field-label">Payload JSON</label><textarea className="sxi-textarea" style={{ minHeight: 140 }} value={payload} onChange={(e) => setPayload(e.target.value)} /></div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" onClick={sign}>Generate Signed HS256 JWT</button>
        {token && <button type="button" className="btn btn-secondary" onClick={async () => { await copyToClipboard(token); showToast('Copied JWT'); }}><Copy size={13} /> Copy JWT</button>}
      </div>
      {token && <textarea className="sxi-textarea" style={{ minHeight: 90 }} readOnly value={token} />}
    </div>
  );
}

// 6. GITIGNORE & CONVENTIONAL COMMIT & SEMVER STUDIO
const GITIGNORE_TEMPLATES: Record<string, string> = {
  node: 'node_modules/\ndist/\n.env\n.env.local\nnpm-debug.log*\n',
  python: '__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n*.sqlite3\n',
  nextjs: '.next/\nout/\nnode_modules/\n.env*.local\n',
  macos_windows: '.DS_Store\nThumbs.db\nDesktop.ini\n*.swp\n'
};

export function GitSemverStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [selected, setSelected] = useState<string[]>(['node', 'macos_windows']);
  const [semver, setSemver] = useState('1.4.2');
  const [cType, setCType] = useState('feat');
  const [cScope, setCScope] = useState('pdf');
  const [cMsg, setCMsg] = useState('add interactive signature pad');

  if (tool.id.includes('semver')) {
    const [maj, min, pat] = semver.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input className="sxi-input mono" value={semver} onChange={(e) => setSemver(e.target.value)} />
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Next Patch</div><div className="stat-cell-value">{maj}.{min}.{pat + 1}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Next Minor</div><div className="stat-cell-value">{maj}.{min + 1}.0</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Next Major</div><div className="stat-cell-value">{maj + 1}.0.0</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Caret Range</div><div className="stat-cell-value">^{maj}.{min}.{pat}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id.includes('conventional-commit') || tool.id.includes('git-branch')) {
    const commitLine = `${cType}${cScope ? `(${cScope})` : ''}: ${cMsg}`;
    const branchName = `${cType}/${cScope ? `${cScope}-` : ''}${cMsg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-grid-3">
          <select className="sxi-select" value={cType} onChange={(e) => setCType(e.target.value)}>
            <option value="feat">feat</option><option value="fix">fix</option><option value="docs">docs</option><option value="refactor">refactor</option><option value="chore">chore</option><option value="test">test</option>
          </select>
          <input className="sxi-input mono" value={cScope} onChange={(e) => setCScope(e.target.value)} placeholder="scope" />
          <input className="sxi-input" value={cMsg} onChange={(e) => setCMsg(e.target.value)} placeholder="summary" />
        </div>
        <div className="panel-box toolbar-between"><span className="mono" style={{ color: 'var(--text-main)' }}>{commitLine}</span><button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(commitLine); showToast('Copied commit'); }}><Copy size={12} /> Copy Commit</button></div>
        <div className="panel-box toolbar-between"><span className="mono" style={{ color: 'var(--accent-blue-ink)' }}>{branchName}</span><button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await copyToClipboard(branchName); showToast('Copied branch'); }}><Copy size={12} /> Copy Branch</button></div>
      </div>
    );
  }

  const out = selected.map((k) => `# ${k.toUpperCase()}\n${GITIGNORE_TEMPLATES[k] || ''}`).join('\n');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        {Object.keys(GITIGNORE_TEMPLATES).map((k) => (
          <button
            key={k}
            type="button"
            className={`tab-btn ${selected.includes(k) ? 'is-active' : ''}`}
            onClick={() => setSelected((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
          >
            {k}
          </button>
        ))}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => downloadText(out, '.gitignore')}><Download size={12} /> Download .gitignore</button>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 240 }} readOnly value={out} />
    </div>
  );
}
