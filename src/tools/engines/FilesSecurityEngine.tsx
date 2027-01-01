import { useEffect, useState } from 'react';
import { Copy, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { copyToClipboard } from '../../utils/fileHelpers';
import {
  AesCryptoTool,
  HashGeneratorTool,
  MagicBytesTool,
  PasswordUuidTool,
  QrBarcodeTool,
  ZipStudioTool
} from '../FileSecurityTools';
import {
  BatchRenameDupesStudio,
  BinaryFileAesStudio,
  StructuredQrStudio
} from './FilesSecurityProcessors';
import { QrScannerStudio } from './MathQrProcessors';
import { FileSizeAnalyzerStudio, HexViewerStudio, PassphrasePinStudio } from './FilesUtilProStudios';

// RFC 6238 TOTP + RSA/ECDSA WEB CRYPTO KEYPAIR GENERATOR
function base32Decode(input: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) {
    const val = alphabet.indexOf(ch);
    if (val >= 0) bits += val.toString(2).padStart(5, '0');
  }
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return out;
}

function SecurityKeysEngine({ tool }: { tool: RawToolEntry }) {
  const { showToast } = useApp();
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [totp, setTotp] = useState('------');
  const [remaining, setRemaining] = useState(30);
  const [pubPem, setPubPem] = useState('');
  const [privPem, setPrivPem] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (tool.id !== 'totp-generator') return;
    const tick = async () => {
      try {
        const epoch = Math.floor(Date.now() / 1000);
        setRemaining(30 - (epoch % 30));
        const counter = Math.floor(epoch / 30);
        const msg = new ArrayBuffer(8);
        const view = new DataView(msg);
        view.setUint32(4, counter, false);
        const keyBytes = base32Decode(secret);
        if (!keyBytes.length) return;
        const key = await crypto.subtle.importKey('raw', keyBytes as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
        const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
        const offset = sig[sig.length - 1] & 0x0f;
        const bin =
          ((sig[offset] & 0x7f) << 24) |
          ((sig[offset + 1] & 0xff) << 16) |
          ((sig[offset + 2] & 0xff) << 8) |
          (sig[offset + 3] & 0xff);
        setTotp(String(bin % 1000000).padStart(6, '0'));
      } catch {
        setTotp('INVALID');
      }
    };
    void tick();
    const iv = window.setInterval(() => void tick(), 1000);
    return () => window.clearInterval(iv);
  }, [tool.id, secret]);

  const toPem = (buf: ArrayBuffer, header: string) => {
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    const lines = b64.match(/.{1,64}/g)?.join('\n') || b64;
    return `-----BEGIN ${header}-----\n${lines}\n-----END ${header}-----`;
  };

  const genKeyPair = async () => {
    setBusy(true);
    try {
      const kp = await crypto.subtle.generateKey(
        { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        true,
        ['encrypt', 'decrypt']
      );
      const spki = await crypto.subtle.exportKey('spki', kp.publicKey);
      const pkcs8 = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
      setPubPem(toPem(spki, 'PUBLIC KEY'));
      setPrivPem(toPem(pkcs8, 'PRIVATE KEY'));
      showToast('Generated 2048-bit RSA keypair locally');
    } finally {
      setBusy(false);
    }
  };

  if (tool.id === 'totp-generator') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="field-group">
          <label className="field-label">Base32 Secret Key (RFC 6238)</label>
          <input className="sxi-input mono" value={secret} onChange={(e) => setSecret(e.target.value)} />
        </div>
        <div className="panel-box toolbar-between">
          <div>
            <div className="field-label">6-Digit 2FA Code (refreshes in {remaining}s)</div>
            <div className="mono" style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '0.18em' }}>
              {totp}
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={async () => { await copyToClipboard(totp); showToast('Copied TOTP code'); }}>
            <Copy size={14} /> Copy Code
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={genKeyPair}>
          <RefreshCw size={14} /> {busy ? 'Generating 2048-bit RSA…' : 'Generate Local RSA-2048 Key Pair'}
        </button>
      </div>
      {pubPem && (
        <div className="panel-grid-2">
          <div className="field-group">
            <label className="field-label">
              <span>Public Key (SPKI PEM)</span>
              <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(pubPem); showToast('Copied Public Key'); }}><Copy size={11} /> Copy</button>
            </label>
            <textarea className="sxi-textarea" style={{ minHeight: 220 }} readOnly value={pubPem} />
          </div>
          <div className="field-group">
            <label className="field-label">
              <span>Private Key (PKCS#8 PEM)</span>
              <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22 }} onClick={async () => { await copyToClipboard(privPem); showToast('Copied Private Key'); }}><Copy size={11} /> Copy</button>
            </label>
            <textarea className="sxi-textarea" style={{ minHeight: 220 }} readOnly value={privPem} />
          </div>
        </div>
      )}
    </div>
  );
}

export function FilesSecurityEngine({ tool }: { tool: RawToolEntry }) {
  const id = tool.id;
  if (id === 'hex-viewer') return <HexViewerStudio />;
  if (id === 'file-size-analyzer' || id === 'folder-inspector') return <FileSizeAnalyzerStudio />;
  if (id === 'passphrase-generator' || id === 'pin-generator') return <PassphrasePinStudio tool={tool} />;
  if (id === 'encrypt-file' || id === 'decrypt-file') {
    return <BinaryFileAesStudio tool={tool} />;
  }
  if (id === 'batch-rename' || id === 'duplicate-files' || id === 'file-compare') {
    return <BatchRenameDupesStudio tool={tool} />;
  }
  if (id === 'qr-scanner') {
    return <QrScannerStudio />;
  }
  if (id === 'wifi-qr' || id === 'vcard-qr') {
    return <StructuredQrStudio tool={tool} />;
  }
  switch (tool.engine) {
    case 'files-zip':
      return <ZipStudioTool />;
    case 'files-inspect':
      return <MagicBytesTool />;
    case 'files-qr': {
      const isBar = id.includes('barcode');
      const fmt = id === 'ean-barcode' ? 'EAN13' : id === 'upc-barcode' ? 'UPC' : 'CODE128';
      return <QrBarcodeTool defaultTab={isBar ? 'barcode' : 'qr'} defaultBarFormat={fmt} />;
    }
    case 'sec-hash':
      return <HashGeneratorTool />;
    case 'sec-aes':
      return <AesCryptoTool />;
    case 'sec-gen':
      return <PasswordUuidTool />;
    default:
      return <SecurityKeysEngine tool={tool} />;
  }
}
