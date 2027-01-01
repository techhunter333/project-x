import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import QRCode from 'qrcode';
import { Download, Lock, Trash2, Unlock } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, formatBytes } from '../../utils/fileHelpers';

// 1. BINARY AES-256-GCM FILE ENCRYPTOR & DECRYPTOR
export function BinaryFileAesStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const derive = async (password: string, salt: Uint8Array) => {
    const mat = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt as BufferSource, iterations: 150000, hash: 'SHA-256' },
      mat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const encryptFile = async () => {
    if (!file || !pass) return setError('Select a file and enter a passphrase.');
    setBusy(true); setError('');
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await derive(pass, salt);
      const data = await file.arrayBuffer();
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
      const out = new Uint8Array(16 + 12 + ct.length);
      out.set(salt, 0); out.set(iv, 16); out.set(ct, 28);
      downloadBlob(new Blob([out], { type: 'application/octet-stream' }), `${file.name}.pxenc`);
      showToast('Encrypted file with AES-256-GCM');
    } catch {
      setError('Encryption failed.');
    } finally {
      setBusy(false);
    }
  };

  const decryptFile = async () => {
    if (!file || !pass) return setError('Select an encrypted .pxenc file and enter the passphrase.');
    setBusy(true); setError('');
    try {
      const raw = new Uint8Array(await file.arrayBuffer());
      const salt = raw.slice(0, 16);
      const iv = raw.slice(16, 28);
      const ct = raw.slice(28);
      const key = await derive(pass, salt);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
      const outName = file.name.endsWith('.pxenc') ? file.name.slice(0, -6) : `decrypted-${file.name}`;
      downloadBlob(new Blob([plain]), outName);
      showToast(`Decrypted ${outName}`);
    } catch {
      setError('Decryption failed — wrong passphrase or corrupted encrypted file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop any file to ${tool.id === 'decrypt-file' ? 'decrypt' : 'encrypt'} locally`} onFiles={(l) => l[0] && setFile(l[0])} />
      <div className="field-group">
        <label className="field-label">Secret Passphrase (PBKDF2 · 150,000 iterations · AES-256-GCM)</label>
        <input type="password" className="sxi-input mono" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Enter passphrase" />
      </div>
      {error && <div className="sxi-alert is-error">{error}</div>}
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={busy || !file} onClick={encryptFile}><Lock size={14} /> Encrypt File (.pxenc)</button>
        <button type="button" className="btn btn-secondary" disabled={busy || !file} onClick={decryptFile}><Unlock size={14} /> Decrypt File</button>
      </div>
    </div>
  );
}

// 2. BATCH FILE RENAMER (ZIP) & SHA-256 DUPLICATE FILE DETECTOR
export function BatchRenameDupesStudio({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [prefix, setPrefix] = useState('px_');
  const [findStr, setFindStr] = useState(' ');
  const [replaceStr, setReplaceStr] = useState('-');
  const [numbered, setNumbered] = useState(true);
  const [hashes, setHashes] = useState<{ name: string; size: number; sha256: string }[]>([]);

  const isDupes = tool.id === 'duplicate-files' || tool.id === 'file-compare';

  useEffect(() => {
    if (!isDupes || !files.length) { setHashes([]); return; }
    let cancelled = false;
    (async () => {
      const out: { name: string; size: number; sha256: string }[] = [];
      for (const f of files) {
        const digest = await crypto.subtle.digest('SHA-256', await f.arrayBuffer());
        const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
        out.push({ name: f.name, size: f.size, sha256: hex });
      }
      if (!cancelled) setHashes(out);
    })();
    return () => { cancelled = true; };
  }, [files, isDupes]);

  const renamePreview = (f: File, idx: number) => {
    const clean = findStr ? f.name.split(findStr).join(replaceStr) : f.name;
    return `${prefix}${numbered ? `${String(idx + 1).padStart(3, '0')}_` : ''}${clean}`;
  };

  const exportRenamedZip = async () => {
    if (!files.length) return;
    const zip = new JSZip();
    files.forEach((f, i) => zip.file(renamePreview(f, i), f));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'projectx-renamed-files.zip');
    showToast(`Exported ${files.length} renamed file(s) in ZIP`);
  };

  const hashCounts = hashes.reduce<Record<string, number>>((acc, h) => {
    acc[h.sha256] = (acc[h.sha256] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FileDrop multiple label={isDupes ? 'Drop multiple files to detect exact SHA-256 duplicates' : 'Drop multiple files to batch rename & download as ZIP'} onFiles={(a) => setFiles((p) => [...p, ...a])} />
      {!isDupes && (
        <div className="panel-grid-3">
          <div className="field-group"><label className="field-label">Prefix</label><input className="sxi-input mono" value={prefix} onChange={(e) => setPrefix(e.target.value)} /></div>
          <div className="field-group"><label className="field-label">Replace Text</label><input className="sxi-input mono" value={findStr} onChange={(e) => setFindStr(e.target.value)} /></div>
          <div className="field-group"><label className="field-label">With</label><input className="sxi-input mono" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} /></div>
        </div>
      )}
      {files.length > 0 && (
        <>
          <div className="file-list">
            {isDupes
              ? hashes.map((h, i) => {
                  const dupe = hashCounts[h.sha256] > 1;
                  return (
                    <div key={i} className="file-row" style={{ borderColor: dupe ? 'var(--accent-red)' : undefined }}>
                      <div style={{ minWidth: 0 }}>
                        <div className="file-row-name">{h.name} ({formatBytes(h.size)})</div>
                        <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{h.sha256.slice(0, 32)}…</div>
                      </div>
                      <span className="tool-cat-tag" style={{ color: dupe ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        {dupe ? 'DUPLICATE' : 'UNIQUE'}
                      </span>
                    </div>
                  );
                })
              : files.map((f, i) => (
                  <div key={i} className="file-row">
                    <span className="file-row-name">{f.name} → <strong style={{ color: 'var(--accent-blue-ink)' }}>{renamePreview(f, i)}</strong></span>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}><Trash2 size={12} /></button>
                  </div>
                ))}
          </div>
          <div className="toolbar-between">
            {!isDupes ? (
              <>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                  <input type="checkbox" checked={numbered} onChange={(e) => setNumbered(e.target.checked)} /> Prefix 001_, 002_…
                </label>
                <button type="button" className="btn btn-primary" onClick={exportRenamedZip}><Download size={14} /> Download Renamed ZIP</button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFiles([])}>Clear Files</button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// 3. STRUCTURED WI-FI QR & VCARD QR BUILDER
export function StructuredQrStudio({ tool }: { tool: RawToolEntry }) {
  const isWifi = tool.id === 'wifi-qr';
  const [ssid, setSsid] = useState('ProjectX-5G');
  const [wifiPass, setWifiPass] = useState('LocalFirst2027');
  const [enc, setEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [name, setName] = useState('Jaimin Rana');
  const [phone, setPhone] = useState('+91-9876543210');
  const [email, setEmail] = useState('hello@example.com');
  const [org, setOrg] = useState('Project X');
  const [qrUrl, setQrUrl] = useState('');

  const payload = isWifi
    ? `WIFI:T:${enc};S:${ssid};P:${wifiPass};;`
    : `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${org}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;

  useEffect(() => {
    QRCode.toDataURL(payload, { width: 320, margin: 2 }).then(setQrUrl).catch(() => {});
  }, [payload]);

  return (
    <div className="panel-grid-2">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {isWifi ? (
          <>
            <div className="field-group"><label className="field-label">Wi-Fi SSID (Network Name)</label><input className="sxi-input" value={ssid} onChange={(e) => setSsid(e.target.value)} /></div>
            <div className="field-group"><label className="field-label">Password</label><input className="sxi-input mono" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} /></div>
            <div className="field-group">
              <label className="field-label">Security</label>
              <select className="sxi-select" value={enc} onChange={(e) => setEnc(e.target.value as typeof enc)}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div className="field-group"><label className="field-label">Full Name</label><input className="sxi-input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="field-group"><label className="field-label">Organization</label><input className="sxi-input" value={org} onChange={(e) => setOrg(e.target.value)} /></div>
            <div className="field-group"><label className="field-label">Phone</label><input className="sxi-input mono" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div className="field-group"><label className="field-label">Email</label><input className="sxi-input mono" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          </>
        )}
        <a href={qrUrl} download={`${tool.id}.png`} className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
          <Download size={13} /> Download QR PNG
        </a>
      </div>
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.65rem' }}>
        {qrUrl && <img src={qrUrl} alt="Structured QR" style={{ maxWidth: 240, border: '1px solid var(--border)' }} />}
        <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', wordBreak: 'break-all' }}>{payload}</div>
      </div>
    </div>
  );
}
