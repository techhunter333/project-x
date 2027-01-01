import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldCheck, Terminal, WifiOff } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../registry/tools';
import { LOCALES } from '../i18n/translations';

export function AboutPage() {
  return (
    <div className="container tool-page" style={{ maxWidth: 900 }}>
      <div className="tool-breadcrumb">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={13} /> Home
        </Link>
      </div>
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1><Terminal size={20} style={{ color: 'var(--accent-blue-ink)' }} /> About Project X</h1>
          <p>A local-first, privacy-by-architecture browser utility suite.</p>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="stat-strip">
          <div className="stat-cell"><div className="stat-cell-label">Unique Tools</div><div className="stat-cell-value">{TOOLS.length}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Categories</div><div className="stat-cell-value">{CATEGORIES.length}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Languages</div><div className="stat-cell-value">{LOCALES.length}</div></div>
          <div className="stat-cell"><div className="stat-cell-label">Server Uploads</div><div className="stat-cell-value">0 Bytes</div></div>
        </div>
        <div className="settings-card">
          <h2 style={{ color: 'var(--text-main)', fontSize: '1.05rem' }}>Why Browser-Local?</h2>
          <p style={{ fontSize: '0.88rem' }}>
            Traditional online utility sites require uploading your PDFs, photos, spreadsheets, and credentials to remote cloud servers before processing them. Project X executes every PDF engine, Canvas image processor, Web Crypto cipher, Web Audio DSP pipeline, and data converter strictly inside your local browser memory.
          </p>
          <p style={{ fontSize: '0.88rem' }}>
            Once cached by the built-in Service Worker PWA, Project X continues working even with your internet disconnected.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container tool-page" style={{ maxWidth: 900 }}>
      <div className="tool-breadcrumb">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={13} /> Home
        </Link>
      </div>
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1><ShieldCheck size={20} style={{ color: 'var(--accent-green)' }} /> Privacy Policy</h1>
          <p>Zero server uploads. Zero accounts. Zero tracking.</p>
        </div>
      </div>
      <div className="settings-card" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
        <p><strong style={{ color: 'var(--text-main)' }}>1. Files Never Leave Your Device:</strong> Every file you drop into Project X is read using browser-native FileReader, ArrayBuffer, Canvas, Web Crypto, and Web Audio APIs. No file bytes are transmitted over the network.</p>
        <p><strong style={{ color: 'var(--text-main)' }}>2. Local Storage &amp; IndexedDB Only:</strong> Your theme, language, favorites, recent tool history, and optional recent file copies live strictly inside your own browser&apos;s localStorage and IndexedDB. You can inspect, export, or erase them anytime from <Link to="/settings" style={{ color: 'var(--accent-blue-ink)', textDecoration: 'underline' }}>Settings</Link>.</p>
        <p><strong style={{ color: 'var(--text-main)' }}>3. Offline Operation:</strong> You can verify our privacy claim by opening DevTools → Network tab or disconnecting Wi-Fi while running tools.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container tool-page" style={{ maxWidth: 900 }}>
      <div className="tool-breadcrumb">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={13} /> Home
        </Link>
      </div>
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1><WifiOff size={20} style={{ color: 'var(--accent-blue-ink)' }} /> Terms of Use</h1>
          <p>Simple, transparent terms for using Project X locally.</p>
        </div>
      </div>
      <div className="settings-card" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
        <p>Project X is provided as a free, client-side browser utility suite on an &quot;as-is&quot; basis. Because all transformations execute locally on your hardware, you retain 100% ownership and responsibility for all files and outputs you generate.</p>
        <p>Always keep backup copies of irreplaceable documents before running destructive operations, redactions, or encryption. Remember that AES-256-GCM encryption cannot be recovered if you lose your passphrase.</p>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container tool-page" style={{ maxWidth: 900 }}>
      <div className="tool-breadcrumb">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={13} /> Home
        </Link>
      </div>
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1><Mail size={20} style={{ color: 'var(--accent-blue-ink)' }} /> Contact &amp; Feedback</h1>
          <p>Report a bug, request a new local utility, or suggest a translation improvement.</p>
        </div>
      </div>
      <div className="settings-card" style={{ fontSize: '0.88rem' }}>
        <p>Project X runs 100% locally in your browser with zero accounts and zero uploads.</p>
        <div className="toolbar-row">
          <Link to="/tools" className="btn btn-primary btn-sm">Browse All Tools</Link>
          <Link to="/settings" className="btn btn-secondary btn-sm">Manage Local Data</Link>
        </div>
      </div>
    </div>
  );
}
