import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard, downloadText } from '../../utils/fileHelpers';
import {
  CidrCalcTool,
  CsvJsonTool,
  EncoderTool,
  EpochCronTool,
  JsonYamlTool,
  JwtDecoderTool,
  RegexTesterTool,
  TextDiffTool
} from '../DevTools';
import {
  CodeFormatStudio,
  CsvPowerStudio,
  ExtendedEncoderStudio,
  GitSemverStudio,
  JsonPowerStudio,
  JwtGeneratorStudio
} from './DataDevProcessors';
import { DateWorldClockStudio } from './FinanceDateProcessors';
import { Base32AsciiStudio, HttpClientStudio, NetworkAdvancedStudio } from './DevExtraProcessors';
import { CsvColumnToolsStudio, DurationCalcStudio, JsonTreeViewerStudio } from './DataDevProStudios';
import { GitHubUrlParserStudio, RegexExtraStudio } from './MissingProStudios';

// MOCK DATA GENERATOR (JSON / CSV / SQL)
function MockDataEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [rows, setRows] = useState(12);
  const [fmt, setFmt] = useState<'json' | 'csv' | 'sql'>(tool.id === 'mock-csv' ? 'csv' : 'json');
  const [seed, setSeed] = useState(1);

  const output = useMemo(() => {
    const first = ['Aarav', 'Maya', 'Liam', 'Sofia', 'Kenji', 'Elena', 'Rohan', 'Chloe', 'Mateo', 'Priya'];
    const last = ['Patel', 'Chen', 'Silva', 'Kowalski', 'Tanaka', 'Rana', 'Morgan', 'Kaur', 'Rossi', 'Kim'];
    const roles = ['engineer', 'designer', 'qa_lead', 'analyst', 'admin'];
    const data = Array.from({ length: rows }, (_, i) => {
      const fn = first[(i + seed * 3) % first.length];
      const ln = last[(i * 2 + seed) % last.length];
      return {
        id: i + 1,
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i + 1}@example.dev`,
        role: roles[(i + seed) % roles.length],
        score: ((i * 17 + seed * 31) % 100) + 1,
        active: (i + seed) % 3 !== 0
      };
    });
    if (fmt === 'json') return JSON.stringify(data, null, 2);
    if (fmt === 'csv') {
      const keys = Object.keys(data[0] || {});
      return [keys.join(','), ...data.map((r) => keys.map((k) => JSON.stringify((r as Record<string, unknown>)[k])).join(','))].join('\n');
    }
    return data
      .map((r) => `INSERT INTO users (id, name, email, role, score, active) VALUES (${r.id}, '${r.name}', '${r.email}', '${r.role}', ${r.score}, ${r.active});`)
      .join('\n');
  }, [rows, fmt, seed]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        <div className="toolbar-row">
          {(['json', 'csv', 'sql'] as const).map((f) => (
            <button key={f} type="button" className={`tab-btn ${fmt === f ? 'is-active' : ''}`} onClick={() => setFmt(f)}>{f.toUpperCase()}</button>
          ))}
          <input type="number" className="sxi-input mono" style={{ width: 90, height: 32 }} min={1} max={500} value={rows} onChange={(e) => setRows(Math.max(1, Math.min(500, Number(e.target.value))))} />
        </div>
        <div className="toolbar-row">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSeed((s) => s + 1)}><RefreshCw size={12} /> Regenerate</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(output); showToast('Copied mock dataset'); }}><Copy size={12} /> Copy</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadText(output, `mock-data.${fmt}`)}><Download size={12} /> Save</button>
        </div>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 320 }} readOnly value={output} />
    </div>
  );
}

// URL / UTM / QUERY STRING ENGINE
function UrlEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [rawUrl, setRawUrl] = useState('https://example.com/tools?utm_source=x&utm_medium=social&ref=home&tab=pdf');
  const [utmSource, setUtmSource] = useState('newsletter');
  const [utmMedium, setUtmMedium] = useState('email');
  const [utmCampaign, setUtmCampaign] = useState('launch_v2');

  const parsed = useMemo(() => {
    try {
      const u = new URL(rawUrl.trim());
      const clean = new URL(u.toString());
      Array.from(clean.searchParams.keys()).forEach((k) => {
        if (/^(utm_|fbclid|gclid|mc_cid|mc_eid|ref|igshid)/i.test(k)) clean.searchParams.delete(k);
      });
      const withUtm = new URL(clean.toString());
      if (utmSource) withUtm.searchParams.set('utm_source', utmSource);
      if (utmMedium) withUtm.searchParams.set('utm_medium', utmMedium);
      if (utmCampaign) withUtm.searchParams.set('utm_campaign', utmCampaign);
      return {
        ok: true as const,
        protocol: u.protocol,
        host: u.host,
        pathname: u.pathname,
        params: Array.from(u.searchParams.entries()),
        cleaned: clean.toString(),
        tagged: withUtm.toString()
      };
    } catch {
      return { ok: false as const, error: 'Enter a valid full URL starting with https:// or http://' };
    }
  }, [rawUrl, utmSource, utmMedium, utmCampaign]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="field-group">
        <label className="field-label">Target URL</label>
        <input className="sxi-input mono" value={rawUrl} onChange={(e) => setRawUrl(e.target.value)} />
      </div>
      {!parsed.ok ? (
        <div className="sxi-alert is-error">{parsed.error}</div>
      ) : (
        <>
          <div className="panel-box toolbar-between">
            <div style={{ minWidth: 0 }}>
              <div className="field-label">Tracking-Free Clean URL</div>
              <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{parsed.cleaned}</div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(parsed.cleaned); showToast('Copied clean URL'); }}><Copy size={12} /> Copy</button>
          </div>

          {tool.id.includes('utm-builder') && (
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="panel-grid-3">
                <div className="field-group"><label className="field-label">utm_source</label><input className="sxi-input mono" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} /></div>
                <div className="field-group"><label className="field-label">utm_medium</label><input className="sxi-input mono" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} /></div>
                <div className="field-group"><label className="field-label">utm_campaign</label><input className="sxi-input mono" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} /></div>
              </div>
              <div className="toolbar-between">
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent-blue-ink)', wordBreak: 'break-all' }}>{parsed.tagged}</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await copyToClipboard(parsed.tagged); showToast('Copied UTM URL'); }}><Copy size={12} /> Copy</button>
              </div>
            </div>
          )}

          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">Protocol</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{parsed.protocol}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Host</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{parsed.host}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Path</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{parsed.pathname}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Query Params</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{parsed.params.length}</div></div>
          </div>
        </>
      )}
    </div>
  );
}

// HTTP / CURL / FETCH / AXIOS / HTTPIE GENERATOR
function HttpSnippetEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('POST');
  const [url, setUrl] = useState('https://api.example.com/v1/items');
  const [auth, setAuth] = useState('Bearer YOUR_TOKEN');
  const [body, setBody] = useState('{\n  "name": "Project X",\n  "local": true\n}');
  const [target, setTarget] = useState<'curl' | 'fetch' | 'axios' | 'httpie'>(
    tool.id.includes('fetch') ? 'fetch' : tool.id.includes('axios') ? 'axios' : tool.id.includes('httpie') ? 'httpie' : 'curl'
  );

  const snippet = useMemo(() => {
    const hasBody = method !== 'GET' && body.trim().length > 0;
    if (target === 'curl') {
      return `curl -X ${method} "${url}" \\\n  -H "Content-Type: application/json"${auth ? ` \\\n  -H "Authorization: ${auth}"` : ''}${hasBody ? ` \\\n  -d '${body.replace(/\n/g, ' ')}'` : ''}`;
    }
    if (target === 'fetch') {
      return `const res = await fetch("${url}", {\n  method: "${method}",\n  headers: {\n    "Content-Type": "application/json"${auth ? `,\n    "Authorization": "${auth}"` : ''}\n  }${hasBody ? `,\n  body: JSON.stringify(${body})` : ''}\n});\nconst data = await res.json();`;
    }
    if (target === 'axios') {
      return `import axios from 'axios';\n\nconst { data } = await axios({\n  method: '${method.toLowerCase()}',\n  url: '${url}',\n  headers: {${auth ? ` Authorization: '${auth}' ` : ''}}${hasBody ? `,\n  data: ${body}` : ''}\n});`;
    }
    return `http ${method} ${url} ${auth ? `"Authorization:${auth}" ` : ''}Content-Type:application/json`;
  }, [method, url, auth, body, target]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        {(['curl', 'fetch', 'axios', 'httpie'] as const).map((t) => (
          <button key={t} type="button" className={`tab-btn ${target === t ? 'is-active' : ''}`} onClick={() => setTarget(t)}>{t.toUpperCase()}</button>
        ))}
      </div>
      <div className="panel-grid-3">
        <div className="field-group">
          <label className="field-label">Method</label>
          <select className="sxi-select" value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
            <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
          </select>
        </div>
        <div className="field-group"><label className="field-label">Endpoint URL</label><input className="sxi-input mono" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Authorization Header</label><input className="sxi-input mono" value={auth} onChange={(e) => setAuth(e.target.value)} /></div>
      </div>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">JSON Body</label><textarea className="sxi-textarea" value={body} onChange={(e) => setBody(e.target.value)} /></div>
        <div className="field-group">
          <label className="field-label">
            <span>Generated {target.toUpperCase()}</span>
            <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(snippet); showToast('Copied snippet'); }}><Copy size={11} /> Copy</button>
          </label>
          <textarea className="sxi-textarea" readOnly value={snippet} />
        </div>
      </div>
    </div>
  );
}

// DEV REFERENCE & INTERACTIVE LABS (CHMOD, HTTP STATUS, KEYBOARD TESTER, GIT, SEMVER, BROWSER INFO)
function DevRefEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [chmod, setChmod] = useState([true, true, true, true, false, true, true, false, true]); // 755
  const [lastKey, setLastKey] = useState<{ key: string; code: string; keyCode: number; mods: string } | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    if (tool.id !== 'keyboard-tester') return;
    const fn = (e: KeyboardEvent) => {
      e.preventDefault();
      const mods = [e.ctrlKey && 'Ctrl', e.shiftKey && 'Shift', e.altKey && 'Alt', e.metaKey && 'Meta'].filter(Boolean).join('+') || 'None';
      setLastKey({ key: e.key, code: e.code, keyCode: e.keyCode, mods });
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [tool.id]);

  if (tool.id === 'chmod-calculator') {
    const calcOct = (start: number) => (chmod[start] ? 4 : 0) + (chmod[start + 1] ? 2 : 0) + (chmod[start + 2] ? 1 : 0);
    const oct = `${calcOct(0)}${calcOct(3)}${calcOct(6)}`;
    const sym = [0, 3, 6].map((s) => `${chmod[s] ? 'r' : '-'}${chmod[s + 1] ? 'w' : '-'}${chmod[s + 2] ? 'x' : '-'}`).join('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Octal</div><div className="stat-cell-value">{oct}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Symbolic</div><div className="stat-cell-value">{sym}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Command</div><div className="stat-cell-value">chmod {oct} file</div></div>
        </div>
        <div className="panel-grid-3">
          {(['Owner', 'Group', 'Public'] as const).map((role, rIdx) => (
            <div key={role} className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="field-label">{role}</div>
              {(['Read (4)', 'Write (2)', 'Execute (1)'] as const).map((perm, pIdx) => {
                const i = rIdx * 3 + pIdx;
                return (
                  <label key={perm} style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                    <input type="checkbox" checked={chmod[i]} onChange={() => setChmod(chmod.map((v, idx) => (idx === i ? !v : v)))} /> {perm}
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tool.id === 'keyboard-tester') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="panel-box" style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
          <div className="mono" style={{ fontSize: '1.8rem', color: 'var(--text-main)', fontWeight: 600 }}>
            {lastKey ? lastKey.key : 'Press any key on your keyboard'}
          </div>
          {lastKey && (
            <div className="mono" style={{ marginTop: '0.65rem', fontSize: '0.82rem', color: 'var(--accent-blue-ink)' }}>
              event.code: {lastKey.code} · keyCode: {lastKey.keyCode} · Modifiers: {lastKey.mods}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tool.id === 'user-agent' || tool.id === 'browser-info') {
    const rows = [
      ['User-Agent', navigator.userAgent],
      ['Platform', navigator.platform || '—'],
      ['Language', navigator.language],
      ['CPU Cores', String(navigator.hardwareConcurrency || '—')],
      ['Viewport', `${window.innerWidth} × ${window.innerHeight}`],
      ['Screen', `${window.screen.width} × ${window.screen.height} (${window.devicePixelRatio}× DPR)`],
      ['Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Online Status', navigator.onLine ? 'Online' : 'Offline']
    ];
    return (
      <div className="sxi-table-wrap">
        <table className="sxi-table">
          <thead><tr><th>Property</th><th>Local Browser Value</th></tr></thead>
          <tbody>{rows.map(([k, v]) => <tr key={k}><td className="mono" style={{ color: 'var(--text-main)' }}>{k}</td><td className="mono">{v}</td></tr>)}</tbody>
        </table>
      </div>
    );
  }

  const refItems: [string, string][] =
    tool.id === 'git-commands'
      ? [
          ['git status -sb', 'Compact branch and modified files overview'],
          ['git switch -c feat/name', 'Create and switch to a new branch'],
          ['git add -p', 'Interactively stage hunks before committing'],
          ['git log --oneline --graph -n 15', 'Compact commit graph history'],
          ['git stash push -u', 'Stash tracked + untracked files cleanly'],
          ['git reset --soft HEAD~1', 'Undo last commit while keeping staged changes']
        ]
      : tool.id === 'mime-lookup'
        ? [
            ['.pdf', 'application/pdf'],
            ['.png', 'image/png'],
            ['.jpg / .jpeg', 'image/jpeg'],
            ['.webp', 'image/webp'],
            ['.svg', 'image/svg+xml'],
            ['.json', 'application/json'],
            ['.csv', 'text/csv'],
            ['.zip', 'application/zip'],
            ['.mp4', 'video/mp4'],
            ['.wasm', 'application/wasm']
          ]
        : [
            ['200 OK', 'Standard success response'],
            ['201 Created', 'New resource successfully created'],
            ['204 No Content', 'Succeeded with empty response body'],
            ['301 Moved Permanently', 'Permanent URL redirect'],
            ['304 Not Modified', 'Cached representation still valid'],
            ['400 Bad Request', 'Malformed syntax or invalid parameters'],
            ['401 Unauthorized', 'Authentication required or failed'],
            ['403 Forbidden', 'Authenticated but lacking permissions'],
            ['404 Not Found', 'Requested resource does not exist'],
            ['429 Too Many Requests', 'Rate limit exceeded'],
            ['500 Internal Server Error', 'Unhandled server failure'],
            ['502 Bad Gateway', 'Invalid upstream gateway response'],
            ['503 Service Unavailable', 'Temporary overload or maintenance']
          ];

  const filtered = refItems.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <input className="sxi-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${tool.name} entries…`} />
      <div className="file-list">
        {filtered.map(([k, v]) => (
          <div key={k} className="file-row">
            <div>
              <div className="mono" style={{ color: 'var(--text-main)', fontWeight: 600 }}>{k}</div>
              <div style={{ fontSize: '0.76rem' }}>{v}</div>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(k); showToast(`Copied ${k}`); }}><Copy size={12} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// LIVE SANDBOXED HTML / CSS / JS PLAYGROUND
function PlaygroundEngine() {
  const [html, setHtml] = useState('<div class="card">\n  <h2>Project X Live Sandbox</h2>\n  <p>Edit HTML, CSS, or JS locally with zero server roundtrips.</p>\n</div>');
  const [css, setCss] = useState('body { font-family: Inter, sans-serif; background: #09090b; color: #fff; padding: 24px; }\n.card { border: 1px solid #2563eb; padding: 20px; border-radius: 2px; }');
  const [js, setJs] = useState('console.log("Sandbox ready");');

  const srcDoc = `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-3">
        <div className="field-group"><label className="field-label">HTML</label><textarea className="sxi-textarea" value={html} onChange={(e) => setHtml(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">CSS</label><textarea className="sxi-textarea" value={css} onChange={(e) => setCss(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">JavaScript</label><textarea className="sxi-textarea" value={js} onChange={(e) => setJs(e.target.value)} /></div>
      </div>
      <iframe
        title="Local Playground Preview"
        sandbox="allow-scripts"
        srcDoc={srcDoc}
        style={{ width: '100%', height: 280, border: '1px solid var(--border)', background: '#09090b', borderRadius: 2 }}
      />
    </div>
  );
}

export function DataDevEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (
    id === 'json-to-typescript' || id === 'json-to-sql' || id === 'json-schema' || id === 'json-sort-keys' ||
    id === 'json-flatten' || id === 'json-unflatten' || id === 'json-escape' || id === 'json-unescape' ||
    id === 'json-path' || id === 'json-minifier'
  ) {
    return <JsonPowerStudio tool={tool} />;
  }
  if (
    id === 'sql-formatter' || id === 'sql-minifier' || id === 'sql-insert-generator' || id === 'sql-in-clause' ||
    id === 'xml-formatter' || id === 'xml-validator' || id === 'html-formatter' || id === 'html-minifier' ||
    id === 'css-formatter' || id === 'css-minifier'
  ) {
    return <CodeFormatStudio tool={tool} />;
  }
  if (
    id === 'csv-chart' || id === 'csv-duplicates' || id === 'csv-missing' || id === 'csv-sort-filter' ||
    id === 'csv-to-sql' || id === 'csv-delimiter-converter' || id === 'tsv-to-csv' || id === 'csv-to-tsv'
  ) {
    return <CsvPowerStudio tool={tool} />;
  }
  if (
    id === 'number-base-converter' || id === 'rot13' || id === 'morse-code' || id === 'binary-converter' ||
    id === 'octal-converter' || id === 'ascii-converter' || id === 'unicode-converter' ||
    id === 'code-point-converter' || id === 'unicode-inspector'
  ) {
    return <ExtendedEncoderStudio tool={tool} />;
  }
  if (id === 'jwt-generator') {
    return <JwtGeneratorStudio />;
  }
  if (id === 'gitignore-generator' || id === 'conventional-commit' || id === 'git-branch-name' || id === 'semver-calculator' || id === 'semver-parser') {
    return <GitSemverStudio tool={tool} />;
  }
  if (id === 'json-viewer' || id === 'json-studio') {
    return <JsonTreeViewerStudio />;
  }
  if (id === 'csv-split-column' || id === 'csv-merge-columns' || id === 'csv-analyzer' || id === 'csv-cleaner') {
    return <CsvColumnToolsStudio tool={tool} />;
  }
  if (id === 'time-calculator' || id === 'duration-calculator') {
    return <DurationCalcStudio />;
  }
  if (id === 'github-url-parser') {
    return <GitHubUrlParserStudio />;
  }
  if (id === 'regex-escape' || id === 'regex-splitter' || id === 'regex-match-extractor') {
    return <RegexExtraStudio tool={tool} />;
  }
  if (id === 'http-client') {
    return <HttpClientStudio />;
  }
  if (id === 'ipv6-calculator' || id === 'ip-converter' || id === 'cidr-splitter') {
    return <NetworkAdvancedStudio tool={tool} />;
  }
  if (id === 'base32-encoder' || id === 'ascii-table') {
    return <Base32AsciiStudio tool={tool} />;
  }
  if (id === 'date-difference' || id === 'working-days' || id === 'add-days' || id === 'world-clock' || id === 'timezone-converter' || id === 'week-number') {
    return <DateWorldClockStudio />;
  }

  switch (tool.engine) {
    case 'dev-format':
      return <JsonYamlTool />;
    case 'data-csv':
      return <CsvJsonTool />;
    case 'data-mock':
      return <MockDataEngine tool={tool} />;
    case 'dev-diff':
      return <TextDiffTool />;
    case 'dev-encode': {
      const def = id.includes('url') ? 'url' : id.includes('hex') ? 'hex' : id.includes('html') ? 'html' : 'base64';
      return <EncoderTool defaultMode={def} />;
    }
    case 'dev-jwt':
      return <JwtDecoderTool />;
    case 'dev-regex':
      return <RegexTesterTool />;
    case 'dev-network':
      return <CidrCalcTool />;
    case 'dev-time':
      return <EpochCronTool />;
    case 'dev-url':
      return <UrlEngine tool={tool} />;
    case 'dev-http':
      return <HttpSnippetEngine tool={tool} />;
    case 'dev-playground':
      return <PlaygroundEngine />;
    default:
      return <DevRefEngine tool={tool} />;
  }
}
