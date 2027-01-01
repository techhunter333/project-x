import { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
import { Copy, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { copyToClipboard, downloadText } from '../utils/fileHelpers';

// 1. WORD & TEXT ANALYZER
export function WordCounterTool() {
  const { consumeStagedFile } = useApp();
  const [text, setText] = useState(
    'Project X runs every utility directly inside your browser. No files are ever uploaded, no accounts are required, and every tool works offline once loaded.'
  );

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) staged.text().then(setText).catch(() => {});
  }, [consumeStagedFile]);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0) : [];
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0) : [];
    const bytes = new TextEncoder().encode(text).length;
    const freq = new Map<string, number>();
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean.length > 2) freq.set(clean, (freq.get(clean) || 0) + 1);
    });
    const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return {
      words: words.length,
      chars: text.length,
      charsNoSpace: text.replace(/\s/g, '').length,
      sentences: sentences.length,
      paragraphs: paragraphs.length,
      bytes,
      readMin: Math.max(1, Math.ceil(words.length / 225)),
      top
    };
  }, [text]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-cell-label">Words</div><div className="stat-cell-value">{stats.words}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Characters</div><div className="stat-cell-value">{stats.chars}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">No Spaces</div><div className="stat-cell-value">{stats.charsNoSpace}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Sentences</div><div className="stat-cell-value">{stats.sentences}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">UTF-8 Bytes</div><div className="stat-cell-value">{stats.bytes}</div></div>
        <div className="stat-cell"><div className="stat-cell-label">Read Time</div><div className="stat-cell-value">{stats.readMin} min</div></div>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 220 }} value={text} onChange={(e) => setText(e.target.value)} />
      {stats.top.length > 0 && (
        <div className="panel-box">
          <div className="field-label" style={{ marginBottom: '0.5rem' }}>Top Keywords</div>
          <div className="toolbar-row">
            {stats.top.map(([word, cnt]) => (
              <span key={word} className="tool-cat-tag" style={{ fontSize: '0.72rem', padding: '4px 8px' }}>
                {word} × {cnt}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 2. CASE & LINE CLEANER
export function CaseCleanerTool() {
  const { showToast } = useApp();
  const [text, setText] = useState('project x local utility\nproject x local utility\narchitectural design system\nbrowser native engine');

  const splitWords = (s: string) =>
    s
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const transform = (fn: (s: string) => string) => setText((prev) => fn(prev));

  const perLine = (fn: (line: string) => string) =>
    transform((s) => s.split('\n').map(fn).join('\n'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.toUpperCase())}>UPPER</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.toLowerCase())}>lower</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' '))}>Title Case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => { const t = l.trim(); return t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : ''; })}>Sentence case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''))}>camelCase</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''))}>PascalCase</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w.toLowerCase()).join('_'))}>snake_case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w.toUpperCase()).join('_'))}>CONSTANT_CASE</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w.toLowerCase()).join('-'))}>kebab-case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w.toLowerCase()).join('.'))}>dot.case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => perLine((l) => splitWords(l).map((w) => w.toLowerCase()).join('/'))}>path/case</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => Array.from(new Set(s.split('\n'))).join('\n'))}>Dedupe Lines</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'))}>Sort A–Z</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.split('\n').reverse().join('\n'))}>Reverse Lines</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => { const arr = s.split('\n'); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr.join('\n'); })}>Shuffle</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.split('\n').map((l) => l.trim()).filter(Boolean).join('\n'))}>Trim &amp; Drop Empty</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.replace(/[ \t]{2,}/g, ' '))}>Collapse Spaces</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.replace(/<[^>]+>/g, ''))}>Strip HTML</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"'))}>Straight Quotes</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => Array.from(new Set(splitWords(s).map((w) => '#' + w.replace(/[^a-zA-Z0-9]/g, '')))).filter((h) => h.length > 1).join(' '))}>#Hashtags</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => transform((s) => s.replace(/\n\n/g, '\n\u2063\n'))}>IG Line Breaks</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await copyToClipboard(text); showToast('Copied cleaned text'); }}>
          <Copy size={12} /> Copy
        </button>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

// 3. MARKDOWN LIVE STUDIO
export function MarkdownStudioTool() {
  const { consumeStagedFile, showToast } = useApp();
  const [md, setMd] = useState(
    `# Project X Specification\n\n> 100% browser-local execution with **zero server uploads**.\n\n## Core Guarantees\n- Instant \`Ctrl+K\` tool launcher\n- Offline PWA caching\n- Sanitized HTML export\n\n| Module | Engine | Status |\n| --- | --- | --- |\n| PDF | pdf-lib | Ready |\n| Crypto | Web Crypto | Ready |\n`
  );

  useEffect(() => {
    const staged = consumeStagedFile();
    if (staged) staged.text().then(setMd).catch(() => {});
  }, [consumeStagedFile]);

  const html = useMemo(() => {
    const raw = marked.parse(md, { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [md]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { downloadText(html, 'document.html', 'text/html'); showToast('Exported HTML'); }}>
          <Download size={13} /> Export HTML
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { downloadText(md, 'document.md', 'text/markdown'); showToast('Exported Markdown'); }}>
          <Download size={13} /> Export .MD
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(html); showToast('Copied sanitized HTML'); }}>
          <Copy size={12} /> Copy HTML
        </button>
      </div>
      <div className="panel-grid-2">
        <div className="field-group">
          <label className="field-label">Markdown Source</label>
          <textarea className="sxi-textarea" style={{ minHeight: 340 }} value={md} onChange={(e) => setMd(e.target.value)} />
        </div>
        <div className="field-group">
          <label className="field-label">Live Sanitized Preview</label>
          <div className="panel-box md-preview" style={{ minHeight: 340, overflowY: 'auto' }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </div>
  );
}

// 4. LATEX / KATEX FORMULA STUDIO
const PRESETS = [
  { name: 'Quadratic', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { name: 'Euler', tex: 'e^{i\\pi} + 1 = 0' },
  { name: 'Gaussian', tex: '\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}' },
  { name: 'Matrix', tex: 'A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}, \\quad \\det(A) = ad - bc' }
];

export function LatexStudioTool() {
  const { showToast } = useApp();
  const [tex, setTex] = useState(PRESETS[0].tex);
  const [displayMode, setDisplayMode] = useState(true);

  const rendered = useMemo(() => {
    try {
      return {
        html: katex.renderToString(tex, { displayMode, throwOnError: true }),
        error: ''
      };
    } catch (err) {
      return { html: '', error: err instanceof Error ? err.message : 'LaTeX syntax error' };
    }
  }, [tex, displayMode]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="toolbar-between">
        <div className="toolbar-row">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" className="btn btn-secondary btn-sm" onClick={() => setTex(p.tex)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="toolbar-row">
          <label style={{ fontSize: '0.78rem', color: 'var(--text-main)' }}>
            <input type="checkbox" checked={displayMode} onChange={(e) => setDisplayMode(e.target.checked)} /> Display mode
          </label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await copyToClipboard(tex); showToast('Copied LaTeX'); }}>
            <Copy size={12} /> Copy TeX
          </button>
        </div>
      </div>
      <textarea className="sxi-textarea" style={{ minHeight: 110 }} value={tex} onChange={(e) => setTex(e.target.value)} />
      {rendered.error ? (
        <div className="sxi-alert is-error">{rendered.error}</div>
      ) : (
        <div
          className="panel-box"
          style={{ minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem', color: 'var(--text-main)', overflowX: 'auto' }}
          dangerouslySetInnerHTML={{ __html: rendered.html }}
        />
      )}
    </div>
  );
}
