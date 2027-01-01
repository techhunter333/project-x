import { useEffect, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Eye, EyeOff, KeyRound, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { FileDrop } from '../../components/FileDrop';
import { useApp } from '../../context/AppContext';
import type { RawToolEntry } from '../../registry/tools';
import { downloadBlob, formatBytes, stripExtension } from '../../utils/fileHelpers';

export function PdfSecurityEngine({ tool }: { tool: RawToolEntry }) {
  const { consumeStagedFile, addRecentFile, showToast } = useApp();
  const isUnlock = tool.id === 'pdf-unlock';
  const isChange = tool.id === 'pdf-change-password';
  const isRestrict = tool.id === 'pdf-restrict';

  const [file, setFile] = useState<File | null>(null);
  const [isEncrypted, setIsEncrypted] = useState<boolean | null>(null);
  const [currentPass, setCurrentPass] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [ownerPass, setOwnerPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [algorithm, setAlgorithm] = useState<'AES-256' | 'AES-128'>('AES-256');
  const [restrict, setRestrict] = useState(isRestrict);
  const [printing, setPrinting] = useState<'highResolution' | 'lowResolution' | 'none'>('none');
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [allowAnnotating, setAllowAnnotating] = useState(false);
  const [allowForms, setAllowForms] = useState(true);
  const [allowAssembly, setAllowAssembly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const inspectFile = async (f: File) => {
    setFile(f);
    addRecentFile(f);
    setError('');
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setIsEncrypted(doc.isEncrypted);
    } catch {
      setIsEncrypted(true);
    }
  };

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged && staged.name.toLowerCase().endsWith('.pdf')) void inspectFile(staged);
  }, [consumeStagedFile]);

  const handleProtectOrRestrict = async () => {
    if (!file) return;
    setError('');
    if (!isRestrict) {
      if (!password) return setError('Enter a password to encrypt the PDF.');
      if (password !== confirmPass) return setError('Password and Confirm password do not match.');
    } else if (!ownerPass && !password) {
      return setError('Enter an owner password to enforce PDF permission restrictions.');
    }

    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, currentPass ? { password: currentPass } : { ignoreEncryption: true });
      const effectiveUser = isRestrict ? '' : password;
      const effectiveOwner = ownerPass || password || 'owner-lock';

      doc.encrypt({
        userPassword: effectiveUser,
        ownerPassword: effectiveOwner,
        algorithm,
        permissions: restrict
          ? {
              printing: printing === 'none' ? false : printing,
              copying: allowCopying,
              modifying: allowModifying,
              annotating: allowAnnotating,
              fillingForms: allowForms,
              contentAccessibility: allowCopying,
              documentAssembly: allowAssembly
            }
          : {
              printing: 'highResolution',
              copying: true,
              modifying: true,
              annotating: true,
              fillingForms: true,
              contentAccessibility: true,
              documentAssembly: true
            }
      });

      const out = await doc.save({ useObjectStreams: false });
      const suffix = isRestrict ? 'restricted' : isChange ? 'reprotected' : 'protected';
      downloadBlob(
        new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        `${stripExtension(file.name)}-${suffix}.pdf`
      );
      showToast(`Encrypted PDF with ${algorithm}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encrypt PDF. Verify current password if already protected.');
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async () => {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { password: currentPass });
      const clean = await PDFDocument.create();
      const pages = await clean.copyPages(doc, doc.getPageIndices());
      pages.forEach((p) => clean.addPage(p));
      const out = await clean.save();
      downloadBlob(
        new Blob([new Uint8Array(out)], { type: 'application/pdf' }),
        `${stripExtension(file.name)}-unlocked.pdf`
      );
      showToast('Unlocked PDF & removed password/restrictions');
    } catch {
      setError('Could not unlock PDF — check that the entered password is correct.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <FileDrop
        accept=".pdf,application/pdf"
        label={file ? `${file.name} (${formatBytes(file.size)})` : `Drop a PDF for ${tool.name}`}
        sublabel="Real ISO 32000-2 AES-256 / AES-128 encryption & decryption — 100% browser-local"
        onFiles={(l) => l[0] && void inspectFile(l[0])}
      />

      {file && (
        <div className="panel-box toolbar-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
            <strong style={{ color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {file.name}
            </strong>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {formatBytes(file.size)}
            </span>
          </div>
          <span
            className="tool-cat-tag"
            style={{
              padding: '3px 8px',
              color: isEncrypted ? 'var(--accent-amber)' : 'var(--accent-green)',
              borderColor: isEncrypted ? 'rgba(245,158,11,0.4)' : 'rgba(34,197,94,0.4)'
            }}
          >
            {isEncrypted ? 'ENCRYPTED' : 'NOT ENCRYPTED'}
          </span>
        </div>
      )}

      {error && <div className="sxi-alert is-error"><ShieldAlert size={15} /> {error}</div>}

      {isUnlock ? (
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="field-group">
            <label className="field-label">Current PDF Password (leave blank if only owner-restricted)</label>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="sxi-input mono"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="Enter PDF password…"
              />
              <button type="button" className="sxi-icon-btn" style={{ width: 38, height: 38 }} onClick={() => setShowPass((v) => !v)} aria-label="Toggle password visibility">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={handleUnlock}>
              <Unlock size={14} /> {busy ? 'Unlocking…' : 'Unlock & Download PDF'}
            </button>
          </div>
        </div>
      ) : (
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="field-label" style={{ color: 'var(--text-main)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={13} /> Protection
            </span>
          </div>

          {(isChange || isEncrypted) && (
            <div className="field-group">
              <label className="field-label">Current Password (required if source PDF is encrypted)</label>
              <input
                type="password"
                className="sxi-input mono"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                placeholder="Current PDF password…"
              />
            </div>
          )}

          {!isRestrict ? (
            <div className="panel-grid-2">
              <div className="field-group">
                <label className="field-label">{isChange ? 'New Password' : 'Password'}</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="sxi-input mono"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter strong password…"
                  />
                  <button type="button" className="sxi-icon-btn" style={{ width: 38, height: 38 }} onClick={() => setShowPass((v) => !v)} aria-label="Toggle visibility">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Confirm Password</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className="sxi-input mono"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Re-enter password…"
                  />
                  <button type="button" className="sxi-icon-btn" style={{ width: 38, height: 38 }} onClick={() => setShowConfirm((v) => !v)} aria-label="Toggle visibility">
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="field-group">
              <label className="field-label">Owner Password (locks permissions without requiring an open password)</label>
              <input
                type={showPass ? 'text' : 'password'}
                className="sxi-input mono"
                value={ownerPass}
                onChange={(e) => setOwnerPass(e.target.value)}
                placeholder="Enter owner permissions password…"
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label">Encryption</label>
            <div className="panel-grid-2" style={{ gap: '0.45rem' }}>
              <button
                type="button"
                className={`tab-btn ${algorithm === 'AES-256' ? 'is-active' : ''}`}
                style={{ justifyContent: 'center', height: 38 }}
                onClick={() => setAlgorithm('AES-256')}
              >
                AES-256 (recommended)
              </button>
              <button
                type="button"
                className={`tab-btn ${algorithm === 'AES-128' ? 'is-active' : ''}`}
                style={{ justifyContent: 'center', height: 38 }}
                onClick={() => setAlgorithm('AES-128')}
              >
                AES-128 (older readers)
              </button>
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-main)', cursor: 'pointer' }}>
            <input type="checkbox" checked={restrict} onChange={(e) => setRestrict(e.target.checked)} />
            Restrict what readers can do
          </label>

          {restrict && (
            <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', background: 'var(--bg-card)' }}>
              {!isRestrict && (
                <div className="field-group">
                  <label className="field-label">Owner Password (optional, defaults to user password)</label>
                  <input type="password" className="sxi-input mono" value={ownerPass} onChange={(e) => setOwnerPass(e.target.value)} placeholder="Separate permissions password…" />
                </div>
              )}
              <div className="field-group">
                <label className="field-label">Printing Permission</label>
                <select className="sxi-select" value={printing} onChange={(e) => setPrinting(e.target.value as typeof printing)}>
                  <option value="none">Disallow Printing</option>
                  <option value="lowResolution">Low Resolution Only</option>
                  <option value="highResolution">Allow High-Resolution Printing</option>
                </select>
              </div>
              <div className="panel-grid-2" style={{ gap: '0.55rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                <label><input type="checkbox" checked={allowCopying} onChange={(e) => setAllowCopying(e.target.checked)} /> Allow copying text &amp; images</label>
                <label><input type="checkbox" checked={allowModifying} onChange={(e) => setAllowModifying(e.target.checked)} /> Allow modifying content</label>
                <label><input type="checkbox" checked={allowAnnotating} onChange={(e) => setAllowAnnotating(e.target.checked)} /> Allow comments &amp; annotations</label>
                <label><input type="checkbox" checked={allowForms} onChange={(e) => setAllowForms(e.target.checked)} /> Allow filling form fields</label>
                <label><input type="checkbox" checked={allowAssembly} onChange={(e) => setAllowAssembly(e.target.checked)} /> Allow inserting / deleting pages</label>
              </div>
            </div>
          )}

          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" disabled={!file || busy} onClick={handleProtectOrRestrict}>
              {isChange ? <KeyRound size={14} /> : <Lock size={14} />}
              {busy ? 'Encrypting…' : isRestrict ? 'Restrict & Download' : isChange ? 'Change Password & Download' : 'Protect & Download'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
