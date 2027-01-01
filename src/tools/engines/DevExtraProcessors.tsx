import { useMemo, useState } from 'react';
import { Copy, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';

// 1. REAL BROWSER HTTP CLIENT
export function HttpClientStudio() {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/todos/1');
  const [headersJson, setHeadersJson] = useState('{\n  "Accept": "application/json"\n}');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState<{ status: number; statusText: string; ms: number; body: string; headers: string } | null>(null);
  const [err, setErr] = useState('');

  const sendReq = async () => {
    setLoading(true); setErr(''); setResp(null);
    const t0 = performance.now();
    try {
      const headers = headersJson.trim() ? JSON.parse(headersJson) : {};
      const r = await fetch(url, {
        method,
        headers,
        body: method !== 'GET' && body.trim() ? body : undefined
      });
      const text = await r.text();
      const hdrs = Array.from(r.headers.entries()).map(([k, v]) => `${k}: ${v}`).join('\n');
      setResp({ status: r.status, statusText: r.statusText, ms: Math.round(performance.now() - t0), body: text, headers: hdrs });
    } catch (e) {
      setErr(e instanceof Error ? `${e.message} (Note: target server must allow browser CORS)` : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <select className="sxi-select" style={{ width: 110 }} value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
          <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option>
        </select>
        <input className="sxi-input mono" style={{ flex: 1, minWidth: 160 }} value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="btn btn-primary" disabled={loading} onClick={sendReq}>
          <Send size={13} /> {loading ? 'Sending…' : 'Send'}
        </button>
      </div>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Headers (JSON)</label><textarea className="sxi-textarea" style={{ minHeight: 110 }} value={headersJson} onChange={(e) => setHeadersJson(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Request Body</label><textarea className="sxi-textarea" style={{ minHeight: 110 }} value={body} onChange={(e) => setBody(e.target.value)} placeholder="JSON or raw body for POST/PUT/PATCH…" /></div>
      </div>
      {err && <div className="sxi-alert is-error">{err}</div>}
      {resp && (
        <>
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">Status</div><div className="stat-cell-value" style={{ color: resp.status < 400 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{resp.status} {resp.statusText}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Latency</div><div className="stat-cell-value">{resp.ms} ms</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Size</div><div className="stat-cell-value">{resp.body.length} B</div></div>
          </div>
          <textarea className="sxi-textarea" style={{ minHeight: 200 }} readOnly value={resp.body} />
        </>
      )}
    </div>
  );
}

// 2. IPv6 EXPAND/COMPRESS, IPv4 CONVERTER, CIDR SPLITTER
export function NetworkAdvancedStudio({ tool }: { tool: RawToolEntry }) {
  const [ipv6, setIpv6] = useState('2001:db8::1');
  const [ipv4, setIpv4] = useState('192.168.1.1');
  const [cidr, setCidr] = useState('192.168.10.0/24');
  const [subPrefix, setSubPrefix] = useState(26);

  if (tool.id === 'ipv6-calculator') {
    const expandIpv6 = (addr: string) => {
      try {
        const [left, right] = addr.trim().split('::');
        const lParts = left ? left.split(':').filter(Boolean) : [];
        const rParts = right !== undefined ? right.split(':').filter(Boolean) : [];
        const missing = right !== undefined ? 8 - (lParts.length + rParts.length) : 0;
        if (missing < 0 || (!right && right !== '' && lParts.length !== 8)) return 'Invalid IPv6';
        const full = [...lParts, ...Array(missing).fill('0'), ...rParts].map((g) => g.padStart(4, '0').toLowerCase());
        return full.length === 8 ? full.join(':') : 'Invalid IPv6';
      } catch {
        return 'Invalid IPv6';
      }
    };
    const expanded = expandIpv6(ipv6);
    const compressed = expanded.includes('Invalid')
      ? expanded
      : expanded
          .split(':')
          .map((g) => g.replace(/^0+/, '') || '0')
          .join(':')
          .replace(/(^|:)(0:)+0(:|$)/, '::');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input className="sxi-input mono" value={ipv6} onChange={(e) => setIpv6(e.target.value)} placeholder="2001:db8::1" />
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Expanded (Full 128-bit)</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{expanded}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Compressed (RFC 5952)</div><div className="stat-cell-value" style={{ fontSize: '0.84rem' }}>{compressed}</div></div>
        </div>
      </div>
    );
  }

  if (tool.id === 'ip-converter') {
    const octs = ipv4.trim().split('.').map(Number);
    const valid = octs.length === 4 && octs.every((n) => Number.isInteger(n) && n >= 0 && n <= 255);
    const intVal = valid ? (((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0) : 0;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input className="sxi-input mono" value={ipv4} onChange={(e) => setIpv4(e.target.value)} />
        {valid ? (
          <div className="stat-strip">
            <div className="stat-cell"><div className="stat-cell-label">32-bit Integer</div><div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>{intVal}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Hex</div><div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>0x{intVal.toString(16).toUpperCase().padStart(8, '0')}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">Binary</div><div className="stat-cell-value" style={{ fontSize: '0.74rem' }}>{octs.map((o) => o.toString(2).padStart(8, '0')).join('.')}</div></div>
            <div className="stat-cell"><div className="stat-cell-label">IPv4-Mapped IPv6</div><div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>::ffff:{ipv4}</div></div>
          </div>
        ) : (
          <div className="sxi-alert is-error">Enter a valid IPv4 address (e.g. 192.168.1.1)</div>
        )}
      </div>
    );
  }

  // CIDR Splitter
  const subnets = useMemo(() => {
    const m = cidr.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);
    if (!m) return [];
    const octs = m.slice(1, 5).map(Number), basePre = Number(m[5]);
    if (subPrefix <= basePre || subPrefix > 32) return [];
    const count = Math.min(64, Math.pow(2, subPrefix - basePre));
    const step = Math.pow(2, 32 - subPrefix);
    const mask = basePre === 0 ? 0 : (0xffffffff << (32 - basePre)) >>> 0;
    const baseNet = ((((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0) & mask) >>> 0;
    const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    return Array.from({ length: count }, (_, i) => {
      const start = (baseNet + i * step) >>> 0;
      const end = (start + step - 1) >>> 0;
      return { cidr: `${toIp(start)}/${subPrefix}`, range: `${toIp(start)} – ${toIp(end)}`, hosts: Math.max(0, step - 2) };
    });
  }, [cidr, subPrefix]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group"><label className="field-label">Parent Network CIDR</label><input className="sxi-input mono" value={cidr} onChange={(e) => setCidr(e.target.value)} /></div>
        <div className="field-group"><label className="field-label">Split Into Prefix (/{subPrefix})</label><input type="range" className="sxi-range" min={8} max={30} value={subPrefix} onChange={(e) => setSubPrefix(Number(e.target.value))} /></div>
      </div>
      <div className="sxi-table-wrap">
        <table className="sxi-table">
          <thead><tr><th>Subnet</th><th>IP Range</th><th>Usable Hosts</th></tr></thead>
          <tbody>
            {subnets.map((s) => (
              <tr key={s.cidr}><td className="mono" style={{ color: 'var(--text-main)' }}>{s.cidr}</td><td className="mono">{s.range}</td><td className="mono">{s.hosts}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 3. RFC 4648 BASE32 ENCODER / DECODER + COMPLETE 128 ASCII TABLE
export function Base32AsciiStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [input, setInput] = useState('Project X TOTP');
  const [out, setOut] = useState('');
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  if (tool.id === 'ascii-table') {
    const rows = Array.from({ length: 128 }, (_, i) => ({
      dec: i,
      hex: i.toString(16).toUpperCase().padStart(2, '0'),
      oct: i.toString(8).padStart(3, '0'),
      bin: i.toString(2).padStart(7, '0'),
      ch: i < 32 ? 'CTRL' : i === 32 ? 'SPACE' : i === 127 ? 'DEL' : String.fromCharCode(i)
    }));
    return (
      <div className="sxi-table-wrap" style={{ maxHeight: 460, overflowY: 'auto' }}>
        <table className="sxi-table">
          <thead><tr><th>DEC</th><th>HEX</th><th>OCT</th><th>BIN</th><th>CHAR</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.dec}><td className="mono">{r.dec}</td><td className="mono">0x{r.hex}</td><td className="mono">{r.oct}</td><td className="mono">{r.bin}</td><td className="mono" style={{ color: 'var(--text-main)', fontWeight: 600 }}>{r.ch}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const encode = () => {
    const bytes = new TextEncoder().encode(input);
    let bits = '', res = '';
    for (const b of bytes) bits += b.toString(2).padStart(8, '0');
    while (bits.length % 5) bits += '0';
    for (let i = 0; i < bits.length; i += 5) res += alpha[parseInt(bits.slice(i, i + 5), 2)];
    while (res.length % 8) res += '=';
    setOut(res);
  };

  const decode = () => {
    const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
    let bits = '';
    for (const c of clean) bits += alpha.indexOf(c).toString(2).padStart(5, '0');
    const bytes = new Uint8Array(Math.floor(bits.length / 8));
    for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
    setOut(new TextDecoder().decode(bytes));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={encode}>Base32 Encode</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={decode}>Base32 Decode</button>
        {out && <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(out); showToast('Copied'); }}><Copy size={12} /> Copy</button>}
      </div>
      <div className="panel-grid-2">
        <textarea className="sxi-textarea" value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea className="sxi-textarea" readOnly value={out} />
      </div>
    </div>
  );
}
