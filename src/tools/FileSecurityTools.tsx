import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { Copy, Download, Lock, RefreshCw, Trash2, Unlock } from 'lucide-react';
import { FileDrop } from '../components/FileDrop';
import { useApp } from '../context/AppContext';
import { copyToClipboard, downloadBlob, downloadText, formatBytes } from '../utils/fileHelpers';

// 1. ZIP ARCHIVE STUDIO
export function ZipStudioTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [mode, setMode] = useState<'create' | 'extract'>('create');
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [zipEntries, setZipEntries] = useState<{ name: string; size: number; dir: boolean; obj: JSZip.JSZipObject }[]>([]);
  const [zipName, setZipName] = useState('projectx-archive.zip');
  const [busy, setBusy] = useState(false);

  const openZip = async (file: File) => {
    setMode('extract');
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const list: { name: string; size: number; dir: boolean; obj: JSZip.JSZipObject }[] = [];
    zip.forEach((relPath, obj) => {
      list.push({
        name: relPath,
        size: (obj as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize || 0,
        dir: obj.dir,
        obj
      });
    });
    setZipEntries(list);
    showToast(`Loaded ${list.filter((x) => !x.dir).length} file(s) from archive`);
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) {
      if (staged.name.toLowerCase().endsWith('.zip')) void openZip(staged);
      else setFilesToZip([staged]);
    }
  }, [consumeStagedFile]);

  const buildZip = async () => {
    if (!filesToZip.length) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      filesToZip.forEach((f) => zip.file(f.name, f));
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      downloadBlob(blob, zipName.endsWith('.zip') ? zipName : `${zipName}.zip`);
      showToast(`Created ZIP with ${filesToZip.length} file(s)`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="toolbar-row">
        <button type="button" className={`tab-btn ${mode === 'create' ? 'is-active' : ''}`} onClick={() => setMode('create')}>
          Create ZIP Archive
        </button>
        <button type="button" className={`tab-btn ${mode === 'extract' ? 'is-active' : ''}`} onClick={() => setMode('extract')}>
          Inspect &amp; Extract ZIP
        </button>
      </div>

      {mode === 'create' ? (
        <>
          <FileDrop multiple label="Drop files to bundle into a ZIP archive" onFiles={(added) => setFilesToZip((p) => [...p, ...added])} />
          {filesToZip.length > 0 && (
            <>
              <div className="file-list">
                {filesToZip.map((f, i) => (
                  <div key={`${f.name}-${i}`} className="file-row">
                    <span className="file-row-name">{f.name}</span>
                    <div className="toolbar-row">
                      <span className="file-row-meta">{formatBytes(f.size)}</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setFilesToZip(filesToZip.filter((_, idx) => idx !== i))}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="toolbar-row">
                <input className="sxi-input mono" style={{ maxWidth: 260 }} value={zipName} onChange={(e) => setZipName(e.target.value)} />
                <button type="button" className="btn btn-primary" disabled={busy} onClick={buildZip}>
                  <Download size={14} /> {busy ? 'Compressing…' : 'Build & Download ZIP'}
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <FileDrop accept=".zip,application/zip" label="Drop a .zip archive to browse and extract locally" onFiles={(l) => l[0] && void openZip(l[0])} />
          {zipEntries.length > 0 && (
            <div className="file-list" style={{ maxHeight: 380, overflowY: 'auto' }}>
              {zipEntries
                .filter((e) => !e.dir)
                .map((entry) => (
                  <div key={entry.name} className="file-row">
                    <span className="file-row-name mono">{entry.name}</span>
                    <div className="toolbar-row">
                      {entry.size > 0 && <span className="file-row-meta">{formatBytes(entry.size)}</span>}
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          const blob = await entry.obj.async('blob');
                          downloadBlob(blob, entry.name.split('/').pop() || 'file');
                        }}
                      >
                        <Download size={12} /> Extract
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// 2. MAGIC-BYTE FILE INSPECTOR
const SIGNATURES: { hex: string; type: string; mime: string }[] = [
  { hex: '25 50 44 46', type: 'PDF Document', mime: 'application/pdf' },
  { hex: '89 50 4E 47 0D 0A 1A 0A', type: 'PNG Image', mime: 'image/png' },
  { hex: 'FF D8 FF', type: 'JPEG Image', mime: 'image/jpeg' },
  { hex: '47 49 46 38', type: 'GIF Image', mime: 'image/gif' },
  { hex: '52 49 46 46', type: 'RIFF Container (WebP / WAV / AVI)', mime: 'application/octet-stream' },
  { hex: '50 4B 03 04', type: 'ZIP / DOCX / XLSX / JAR / APK Archive', mime: 'application/zip' },
  { hex: '1F 8B 08', type: 'GZIP Compressed Archive', mime: 'application/gzip' },
  { hex: '37 7A BC AF 27 1C', type: '7-Zip Archive', mime: 'application/x-7z-compressed' },
  { hex: '52 61 72 21 1A 07', type: 'RAR Archive', mime: 'application/vnd.rar' },
  { hex: '49 44 33', type: 'MP3 Audio (ID3)', mime: 'audio/mpeg' },
  { hex: '66 4C 61 43', type: 'FLAC Audio', mime: 'audio/flac' },
  { hex: '4F 67 67 53', type: 'OGG Media', mime: 'audio/ogg' },
  { hex: '1A 45 DF A3', type: 'Matroska / WebM Video', mime: 'video/webm' },
  { hex: '00 61 73 6D', type: 'WebAssembly Binary (WASM)', mime: 'application/wasm' },
  { hex: '4D 5A', type: 'Windows PE Executable (EXE / DLL)', mime: 'application/vnd.microsoft.portable-executable' },
  { hex: '7F 45 4C 46', type: 'Linux ELF Executable', mime: 'application/x-elf' }
];

export function MagicBytesTool() {
  const { consumeStagedFile } = useApp();
  const [info, setInfo] = useState<{
    name: string;
    size: number;
    claimedMime: string;
    detected: string;
    hexDump: string;
    ascii: string;
  } | null>(null);

  const inspect = async (file: File) => {
    const slice = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    const hexTokens = Array.from(slice).map((b) => b.toString(16).toUpperCase().padStart(2, '0'));
    const hexLine = hexTokens.join(' ');
    let detected = 'Plain Text / Unknown Binary';
    const match = SIGNATURES.find((s) => hexLine.startsWith(s.hex));
    if (match) {
      detected = `${match.type} (${match.mime})`;
    } else if (hexLine.slice(12, 23) === '66 74 79 70') {
      detected = 'ISO Base Media / MP4 / MOV / HEIC (video/mp4)';
    }
    const ascii = Array.from(slice)
      .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
      .join('');
    setInfo({
      name: file.name,
      size: file.size,
      claimedMime: file.type || 'unspecified',
      detected,
      hexDump: hexLine,
      ascii
    });
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) void inspect(staged);
  }, [consumeStagedFile]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <FileDrop label="Drop any file to inspect its magic-byte header signature" onFiles={(l) => l[0] && void inspect(l[0])} />
      {info && (
        <>
          <div className="stat-strip">
            <div className="stat-cell">
              <div className="stat-cell-label">File</div>
              <div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>{info.name}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell-label">Size</div>
              <div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>{formatBytes(info.size)}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell-label">Claimed MIME</div>
              <div className="stat-cell-value" style={{ fontSize: '0.86rem' }}>{info.claimedMime}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-cell-label">Detected Signature</div>
              <div className="stat-cell-value" style={{ fontSize: '0.86rem', color: 'var(--accent-blue-ink)' }}>{info.detected}</div>
            </div>
          </div>
          <div className="panel-box">
            <div className="field-label" style={{ marginBottom: '0.5rem' }}>First 64 Bytes (Hex)</div>
            <div className="mono" style={{ fontSize: '0.78rem', wordBreak: 'break-all', color: 'var(--text-main)' }}>{info.hexDump}</div>
            <div className="field-label" style={{ marginTop: '0.9rem', marginBottom: '0.4rem' }}>ASCII Preview</div>
            <div className="mono" style={{ fontSize: '0.78rem', wordBreak: 'break-all' }}>{info.ascii}</div>
          </div>
        </>
      )}
    </div>
  );
}

// 3. QR CODE & BARCODE STUDIO
export function QrBarcodeTool({ defaultTab, defaultBarFormat }: { defaultTab?: 'qr' | 'barcode'; defaultBarFormat?: string } = {}) {
  const { showToast } = useApp();
  const [tab, setTab] = useState<'qr' | 'barcode'>(defaultTab || 'qr');
  const [value, setValue] = useState(defaultBarFormat === 'EAN13' ? '5901234123457' : defaultBarFormat === 'UPC' ? '123456789012' : 'https://example.com');
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [qrUrl, setQrUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const [barFormat, setBarFormat] = useState(defaultBarFormat || 'CODE128');
  const [barError, setBarError] = useState('');
  const barSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (defaultTab) setTab(defaultTab);
    if (defaultBarFormat) setBarFormat(defaultBarFormat);
  }, [defaultTab, defaultBarFormat]);

  useEffect(() => {
    if (tab !== 'qr') return;
    const text = value || ' ';
    QRCode.toDataURL(text, { width: 320, margin: 2, color: { dark: fg, light: bg } }).then(setQrUrl).catch(() => {});
    QRCode.toString(text, { type: 'svg', margin: 2, color: { dark: fg, light: bg } }).then(setQrSvg).catch(() => {});
  }, [tab, value, fg, bg]);

  useEffect(() => {
    if (tab !== 'barcode' || !barSvgRef.current) return;
    setBarError('');
    try {
      JsBarcode(barSvgRef.current, value || 'PROJECTX-001', {
        format: barFormat,
        lineColor: fg,
        background: bg,
        width: 2,
        height: 76,
        displayValue: true
      });
    } catch (err) {
      setBarError(err instanceof Error ? err.message : 'Invalid value for chosen barcode format.');
    }
  }, [tab, value, barFormat, fg, bg]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="toolbar-row">
        <button type="button" className={`tab-btn ${tab === 'qr' ? 'is-active' : ''}`} onClick={() => setTab('qr')}>
          QR Code
        </button>
        <button type="button" className={`tab-btn ${tab === 'barcode' ? 'is-active' : ''}`} onClick={() => setTab('barcode')}>
          Barcode (1D)
        </button>
      </div>

      <div className="panel-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="field-group">
            <label className="field-label">Content / URL / Payload</label>
            <input className="sxi-input mono" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          {tab === 'barcode' && (
            <div className="field-group">
              <label className="field-label">Barcode Format</label>
              <select className="sxi-select" value={barFormat} onChange={(e) => setBarFormat(e.target.value)}>
                <option value="CODE128">CODE128 (Alphanumeric)</option>
                <option value="CODE39">CODE39</option>
                <option value="EAN13">EAN-13 (12-13 digits)</option>
                <option value="UPC">UPC (12 digits)</option>
              </select>
            </div>
          )}
          <div className="panel-grid-2">
            <div className="field-group">
              <label className="field-label">Foreground</label>
              <input type="color" className="sxi-input" style={{ height: 38, padding: 3 }} value={fg} onChange={(e) => setFg(e.target.value)} />
            </div>
            <div className="field-group">
              <label className="field-label">Background</label>
              <input type="color" className="sxi-input" style={{ height: 38, padding: 3 }} value={bg} onChange={(e) => setBg(e.target.value)} />
            </div>
          </div>
          <div className="toolbar-row">
            {tab === 'qr' ? (
              <>
                <a href={qrUrl} download="projectx-qr.png" className="btn btn-primary btn-sm">
                  <Download size={13} /> PNG
                </a>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { downloadText(qrSvg, 'projectx-qr.svg', 'image/svg+xml'); showToast('Downloaded QR SVG'); }}>
                  <Download size={13} /> SVG
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (barSvgRef.current) {
                    downloadText(barSvgRef.current.outerHTML, 'projectx-barcode.svg', 'image/svg+xml');
                    showToast('Downloaded Barcode SVG');
                  }
                }}
              >
                <Download size={13} /> Download SVG
              </button>
            )}
          </div>
        </div>

        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 240 }}>
          {tab === 'qr' ? (
            qrUrl && <img src={qrUrl} alt="QR Code" style={{ maxWidth: 240, border: '1px solid var(--border)' }} />
          ) : (
            <>
              <svg ref={barSvgRef} style={{ maxWidth: '100%' }} />
              {barError && <div className="sxi-alert is-error" style={{ marginTop: '0.75rem' }}>{barError}</div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// 4. ENGINEERING UNIT CONVERTER
const UNIT_GROUPS: Record<string, { label: string; units: Record<string, number> }> = {
  data: {
    label: 'Data Storage',
    units: {
      Bits: 0.125,
      Bytes: 1,
      'KB (10³)': 1000,
      'KiB (2¹⁰)': 1024,
      'MB (10⁶)': 1e6,
      'MiB (2²⁰)': 1048576,
      'GB (10⁹)': 1e9,
      'GiB (2³⁰)': 1073741824,
      'TB (10¹²)': 1e12
    }
  },
  length: {
    label: 'Length',
    units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048, yard: 0.9144, mile: 1609.344 }
  },
  mass: {
    label: 'Mass / Weight',
    units: { mg: 0.001, g: 1, kg: 1000, tonne: 1e6, oz: 28.3495, lb: 453.59237 }
  },
  speed: {
    label: 'Speed',
    units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 }
  },
  area: {
    label: 'Area',
    units: { 'm²': 1, 'cm²': 0.0001, 'km²': 1e6, 'ft²': 0.092903, acre: 4046.856, hectare: 10000 }
  },
  volume: {
    label: 'Volume',
    units: { mL: 0.001, L: 1, 'm³': 1000, 'US gal': 3.78541, cup: 0.236588, 'fl oz': 0.0295735 }
  },
  time: {
    label: 'Duration',
    units: { ms: 0.001, sec: 1, min: 60, hour: 3600, day: 86400, week: 604800 }
  }
};

export function UnitCalcTool({ defaultGroup }: { defaultGroup?: string } = {}) {
  const [group, setGroup] = useState(defaultGroup && UNIT_GROUPS[defaultGroup] ? defaultGroup : 'data');
  const [amount, setAmount] = useState('100');
  const unitKeys = Object.keys(UNIT_GROUPS[group].units);
  const [fromUnit, setFromUnit] = useState(unitKeys[0]);

  useEffect(() => {
    if (defaultGroup && UNIT_GROUPS[defaultGroup]) setGroup(defaultGroup);
  }, [defaultGroup]);

  useEffect(() => {
    const keys = Object.keys(UNIT_GROUPS[group].units);
    if (!keys.includes(fromUnit)) setFromUnit(keys[0]);
  }, [group, fromUnit]);

  const num = parseFloat(amount) || 0;
  const baseVal = num * (UNIT_GROUPS[group].units[fromUnit] || 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="toolbar-row">
        {Object.entries(UNIT_GROUPS).map(([k, v]) => (
          <button key={k} type="button" className={`tab-btn ${group === k ? 'is-active' : ''}`} onClick={() => setGroup(k)}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Value</label>
          <input type="number" className="sxi-input mono" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">From Unit</label>
          <select className="sxi-select" value={fromUnit} onChange={(e) => setFromUnit(e.target.value)}>
            {unitKeys.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="stat-strip">
        {unitKeys.map((u) => {
          const val = baseVal / UNIT_GROUPS[group].units[u];
          const formatted = Number.isFinite(val) ? (Math.abs(val) >= 1e9 || (Math.abs(val) < 1e-4 && val !== 0) ? val.toExponential(4) : Number(val.toPrecision(8)).toString()) : '—';
          return (
            <div key={u} className="stat-cell">
              <div className="stat-cell-label">{u}</div>
              <div className="stat-cell-value" style={{ fontSize: '0.88rem' }}>{formatted}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 5. CRYPTOGRAPHIC HASH & HMAC
export function HashGeneratorTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [text, setText] = useState('Project X local-first architecture');
  const [hmacKey, setHmacKey] = useState('');
  const [expectedHash, setExpectedHash] = useState('');
  const [fileName, setFileName] = useState('');
  const [hashes, setHashes] = useState<Record<string, string>>({});

  const toHex = (buf: ArrayBuffer) =>
    Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

  const compute = async (data: BufferSource) => {
    const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
    const out: Record<string, string> = {};
    for (const algo of algos) {
      const digest = await crypto.subtle.digest(algo, data);
      out[algo] = toHex(digest);
    }
    if (hmacKey.trim()) {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(hmacKey),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      out['HMAC-SHA256'] = toHex(await crypto.subtle.sign('HMAC', key, data));
    }
    setHashes(out);
  };

  useEffect(() => {
    if (!fileName) {
      void compute(new TextEncoder().encode(text));
    }
  }, [text, hmacKey, fileName]);

  const hashFile = async (f: File) => {
    setFileName(`${f.name} (${formatBytes(f.size)})`);
    await compute(await f.arrayBuffer());
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) void hashFile(staged);
  }, [consumeStagedFile]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">
            <span>Input Text</span>
            {fileName && (
              <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={() => setFileName('')}>
                Switch back to text
              </button>
            )}
          </label>
          <textarea
            className="sxi-textarea"
            style={{ minHeight: 110 }}
            value={text}
            onChange={(e) => {
              setFileName('');
              setText(e.target.value);
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <FileDrop label={fileName || 'Or drop any file to compute local checksums'} onFiles={(l) => l[0] && void hashFile(l[0])} />
          <div className="field-group">
            <label className="field-label">Optional HMAC Secret Key</label>
            <input className="sxi-input mono" value={hmacKey} onChange={(e) => setHmacKey(e.target.value)} placeholder="Enter key for HMAC-SHA256" />
          </div>
          <div className="field-group">
            <label className="field-label">Verify Expected Checksum (optional)</label>
            <input className="sxi-input mono" value={expectedHash} onChange={(e) => setExpectedHash(e.target.value)} placeholder="Paste SHA-256 / SHA-512 hash to verify" />
          </div>
        </div>
      </div>

      {expectedHash.trim() && (
        <div
          className={`sxi-alert ${
            Object.values(hashes).some((h) => h.toLowerCase() === expectedHash.trim().toLowerCase()) ? 'is-ok' : 'is-error'
          }`}
        >
          {Object.entries(hashes).find(([, h]) => h.toLowerCase() === expectedHash.trim().toLowerCase())
            ? `VERIFIED MATCH (${Object.entries(hashes).find(([, h]) => h.toLowerCase() === expectedHash.trim().toLowerCase())?.[0]})`
            : 'MISMATCH — Expected checksum does not match any computed digest.'}
        </div>
      )}

      <div className="file-list">
        {Object.entries(hashes).map(([algo, val]) => (
          <div key={algo} className="file-row">
            <div style={{ minWidth: 0 }}>
              <div className="field-label">{algo}</div>
              <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{val}</div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={async () => {
                await copyToClipboard(val);
                showToast(`Copied ${algo}`);
              }}
            >
              <Copy size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 6. AES-256-GCM ENCRYPTOR
export function AesCryptoTool() {
  const { showToast } = useApp();
  const [input, setInput] = useState('Top secret message encrypted locally in-browser.');
  const [passphrase, setPassphrase] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const deriveKey = async (pass: string, salt: Uint8Array) => {
    const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt as BufferSource, iterations: 120000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const encrypt = async () => {
    setError('');
    if (!passphrase) return setError('Enter a passphrase first.');
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(passphrase, salt);
      const cipher = new Uint8Array(
        await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(input))
      );
      const combined = new Uint8Array(salt.length + iv.length + cipher.length);
      combined.set(salt, 0);
      combined.set(iv, salt.length);
      combined.set(cipher, salt.length + iv.length);
      setOutput(btoa(String.fromCharCode(...combined)));
      showToast('Encrypted with AES-256-GCM');
    } catch {
      setError('Encryption failed.');
    }
  };

  const decrypt = async () => {
    setError('');
    if (!passphrase) return setError('Enter the passphrase used to encrypt.');
    try {
      const raw = Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0));
      const salt = raw.slice(0, 16);
      const iv = raw.slice(16, 28);
      const cipher = raw.slice(28);
      const key = await deriveKey(passphrase, salt);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
      setOutput(new TextDecoder().decode(plain));
      showToast('Decrypted successfully');
    } catch {
      setError('Decryption failed — invalid ciphertext or wrong passphrase.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="field-group">
        <label className="field-label">Passphrase (PBKDF2 · 120,000 iterations · SHA-256)</label>
        <input type="password" className="sxi-input mono" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="Enter strong secret passphrase" />
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Plaintext or Base64 Ciphertext</label>
          <textarea className="sxi-textarea" value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Output</span>
            <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(output); showToast('Copied output'); }}>
              <Copy size={11} /> Copy
            </button>
          </label>
          <textarea className="sxi-textarea" readOnly value={output} />
        </div>
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" onClick={encrypt}>
          <Lock size={14} /> Encrypt (AES-256-GCM)
        </button>
        <button type="button" className="btn btn-secondary" onClick={decrypt}>
          <Unlock size={14} /> Decrypt
        </button>
      </div>
    </div>
  );
}

// 7. PASSWORD & UUID GENERATOR
export function PasswordUuidTool() {
  const { showToast } = useApp();
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(6);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [uuids, setUuids] = useState<string[]>([]);
  const [nanoids, setNanoids] = useState<string[]>([]);
  const [secrets, setSecrets] = useState<{ hex: string; b64: string; b64u: string }>({ hex: '', b64: '', b64u: '' });

  const makeUuidV7 = () => {
    const ms = BigInt(Date.now());
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[0] = Number((ms >> 40n) & 0xffn);
    bytes[1] = Number((ms >> 32n) & 0xffn);
    bytes[2] = Number((ms >> 24n) & 0xffn);
    bytes[3] = Number((ms >> 16n) & 0xffn);
    bytes[4] = Number((ms >> 8n) & 0xffn);
    bytes[5] = Number(ms & 0xffn);
    bytes[6] = (bytes[6] & 0x0f) | 0x70;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const h = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };

  const generate = () => {
    let charset = '';
    if (upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (digits) charset += '0123456789';
    if (symbols) charset += '!@#$%^&*()-_=+[]{}|;:,.<>?';
    if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';

    const list: string[] = [];
    for (let c = 0; c < count; c++) {
      const rand = crypto.getRandomValues(new Uint32Array(length));
      let s = '';
      for (let i = 0; i < length; i++) s += charset[rand[i] % charset.length];
      list.push(s);
    }
    const nanoAlpha = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';
    const nList = Array.from({ length: count }, () => {
      const r = crypto.getRandomValues(new Uint8Array(21));
      return Array.from(r, (b) => nanoAlpha[b & 63]).join('');
    });
    const keyBytes = crypto.getRandomValues(new Uint8Array(32));
    const hex = Array.from(keyBytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const b64 = btoa(String.fromCharCode(...keyBytes));
    const b64u = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    setPasswords(list);
    setUuids(Array.from({ length: count }, (_, idx) => (idx % 2 === 0 ? crypto.randomUUID() : makeUuidV7())));
    setNanoids(nList);
    setSecrets({ hex, b64, b64u });
  };

  const poolSize = (upper ? 26 : 0) + (lower ? 26 : 0) + (digits ? 10 : 0) + (symbols ? 26 : 0) || 36;
  const entropyBits = Math.round(length * Math.log2(poolSize));

  useEffect(() => {
    generate();
  }, [length, count, upper, lower, digits, symbols]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">
            <span>Password Length</span>
            <span>{length} chars</span>
          </label>
          <input type="range" className="sxi-range" min={8} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} />
        </div>
        <div className="field-group">
          <label className="field-label">
            <span>Batch Count</span>
            <span>{count}</span>
          </label>
          <input type="range" className="sxi-range" min={1} max={20} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </div>
      </div>

      <div className="toolbar-between">
        <div className="toolbar-row" style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
          <label><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> A-Z</label>
          <label><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> a-z</label>
          <label><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> 0-9</label>
          <label><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Symbols</label>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={generate}>
          <RefreshCw size={13} /> Regenerate
        </button>
      </div>

      <div className="panel-grid-2">
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.6rem' }}>
            <span>CSPRNG Passwords</span>
            <span>~{entropyBits} bits entropy</span>
          </div>
          <div className="file-list">
            {passwords.map((p, i) => (
              <div key={i} className="file-row">
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{p}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(p); showToast('Copied password'); }}>
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.6rem' }}>UUID v4 &amp; Time-Ordered v7</div>
          <div className="file-list">
            {uuids.map((u, i) => (
              <div key={i} className="file-row">
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)' }}>{u}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(u); showToast('Copied UUID'); }}>
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-grid-2">
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.6rem' }}>NanoID (URL-Safe 21-char)</div>
          <div className="file-list">
            {nanoids.map((n, i) => (
              <div key={i} className="file-row">
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-main)' }}>{n}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(n); showToast('Copied NanoID'); }}>
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.6rem' }}>256-Bit Secret Keys (Hex / Base64 / Base64URL)</div>
          <div className="file-list">
            {([['Hex (64 chars)', secrets.hex], ['Base64', secrets.b64], ['Base64URL', secrets.b64u]] as const).map(([lbl, val]) => (
              <div key={lbl} className="file-row">
                <div style={{ minWidth: 0, flex: '1 1 160px' }}>
                  <div className="field-label">{lbl}</div>
                  <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>{val}</div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(val); showToast(`Copied ${lbl}`); }}>
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
