import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, FileUp, Search, Star, Terminal, X } from 'lucide-react';
import { WaveCanvas } from '../components/WaveCanvas';
import { ToolCard } from '../components/ToolCard';
import { useApp } from '../context/AppContext';
import { LOCALES } from '../i18n/translations';
import {
  CATEGORIES,
  TOOLS,
  getToolsByCategory,
  matchToolsForFile,
  searchTools,
  type RawToolEntry
} from '../registry/tools';
import { formatBytes } from '../utils/fileHelpers';

const FEATURED_IDS = [
  'photo-editor', 'pdf-merge', 'image-compress', 'json-formatter',
  'csv-studio', 'pdf-to-images', 'remove-metadata', 'password-generator',
  'invoice-generator', 'markdown-editor', 'qr-generator', 'audio-trimmer'
];

export function HomePage() {
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const { t, localizeTool, favorites, recentIds, setStagedFile, addRecentFile, setCmdOpen } = useApp();

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter((tool) => {
      const loc = localizeTool(tool);
      const hay = `${tool.name} ${tool.description} ${loc.name} ${loc.description} ${tool.id} ${tool.categories.join(' ')} ${tool.accepts.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((term) => hay.includes(term));
    });
  }, [query, localizeTool]);

  const recentTools = useMemo(
    () => recentIds.map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean) as RawToolEntry[],
    [recentIds]
  );

  const favTools = useMemo(
    () => favorites.map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean) as RawToolEntry[],
    [favorites]
  );

  const featuredTools = useMemo(
    () => FEATURED_IDS.map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean) as RawToolEntry[],
    []
  );

  const matchedForDrop = useMemo(
    () => (droppedFile ? matchToolsForFile(droppedFile).slice(0, 8) : []),
    [droppedFile]
  );

  const openWithDroppedFile = (toolId: string) => {
    if (droppedFile) {
      setStagedFile(droppedFile);
      addRecentFile(droppedFile);
    }
    navigate(`/tools/${toolId}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="hero-section">
        <WaveCanvas variant="hero" className="hero-wave-canvas" />
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="sxi-eyebrow">
                <span className="sxi-eyebrow-sq">
                  <Terminal size={9} />
                </span>
                <span>{t.heroEyebrow}</span>
              </div>

              <h1 className="hero-title">
                {t.heroTitle1}
                <br />
                {t.heroTitle2}
              </h1>

              <p className="hero-sub">
                <span className="sxi-dash" style={{ marginInlineEnd: '0.55rem' }} />
                {t.heroSub}
              </p>

              <div className="hero-search-row">
                <div className="hero-search-wrap">
                  <Search size={15} className="hero-search-icon" />
                  <input
                    className="hero-search-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                  />
                  {query ? (
                    <button
                      type="button"
                      className="hero-search-hint"
                      style={{ pointerEvents: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)' }}
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  ) : (
                    <kbd className="sxi-kbd hero-search-hint">Ctrl+K</kbd>
                  )}
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setCmdOpen(true)}>
                  {t.commandBar}
                </button>
              </div>

              <div className="hero-metrics">
                <div className="hero-metric-item"><strong>{TOOLS.length}</strong> {t.uniqueToolsLabel}</div>
                <div className="hero-metric-item"><strong>{CATEGORIES.length}</strong> {t.categoriesLabel}</div>
                <div className="hero-metric-item"><strong>{LOCALES.length}</strong> {t.languagesLabel}</div>
                <div className="hero-metric-item"><strong>0 B</strong> {t.uploadedLabel}</div>
              </div>
            </div>

            {/* SMART FILE DROPZONE */}
            <div
              className={`hero-dropzone ${dragging ? 'is-dragging' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) setDroppedFile(f);
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setDroppedFile(f);
                  e.target.value = '';
                }}
              />
              <div
                className="dropzone-inner"
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
              >
                <div className="dropzone-icon-box"><FileUp size={18} /></div>
                <div className="dropzone-title">{t.dropzoneTitle}</div>
                <div className="dropzone-sub">{t.dropzoneSub}</div>
              </div>

              {droppedFile && (
                <div className="dropzone-matches">
                  <div className="dropzone-file-bar">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {droppedFile.name} ({formatBytes(droppedFile.size)})
                    </span>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ height: 22, padding: '0 0.4rem' }} onClick={() => setDroppedFile(null)}>
                      Clear
                    </button>
                  </div>
                  <div className="dropzone-match-list">
                    {matchedForDrop.map((tool) => (
                      <button key={tool.id} type="button" className="btn btn-secondary btn-sm" onClick={() => openWithDroppedFile(tool.id)}>
                        {localizeTool(tool).name} <ArrowRight size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="catalog-section">
        <div className="container">
          {query.trim() ? (
            <>
              <div className="section-heading-row" style={{ marginTop: 0 }}>
                <div className="section-title">
                  <span className="sxi-dash" />
                  <span>{t.searchResultsLabel} ({filteredTools.length})</span>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuery('')}>{t.clearLabel}</button>
              </div>
              {filteredTools.length === 0 ? (
                <div className="panel-box" style={{ textAlign: 'center', padding: '2rem' }}>{t.noResults}</div>
              ) : (
                <div className="matrix-grid">
                  {filteredTools.slice(0, 60).map((tool) => <ToolCard key={tool.id} tool={tool} />)}
                </div>
              )}
            </>
          ) : (
            <>
              {favTools.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <div className="section-heading-row" style={{ marginTop: 0 }}>
                    <div className="section-title">
                      <Star size={14} style={{ color: 'var(--accent-amber)' }} />
                      <span>{t.starredTools}</span>
                    </div>
                    <Link to="/favorites" className="section-meta">{t.viewAllLabel} ({favTools.length}) →</Link>
                  </div>
                  <div className="matrix-grid">
                    {favTools.slice(0, 4).map((tool) => <ToolCard key={tool.id} tool={tool} />)}
                  </div>
                </div>
              )}

              {recentTools.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <div className="section-heading-row" style={{ marginTop: 0 }}>
                    <div className="section-title">
                      <Clock size={14} style={{ color: 'var(--accent-blue-ink)' }} />
                      <span>{t.recentlyUsed}</span>
                    </div>
                    <Link to="/recent" className="section-meta">{t.historyLabel} ({recentTools.length}) →</Link>
                  </div>
                  <div className="matrix-grid">
                    {recentTools.slice(0, 4).map((tool) => <ToolCard key={tool.id} tool={tool} />)}
                  </div>
                </div>
              )}

              {/* ALL 12 CATEGORIES OVERVIEW MATRIX */}
              <div className="section-heading-row" style={{ marginTop: 0 }}>
                <div className="section-title">
                  <span className="sxi-dash" />
                  <span>{t.allCategoriesTitle}</span>
                </div>
                <Link to="/tools" className="section-meta">{t.browseAllTools} →</Link>
              </div>
              <div className="matrix-grid">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const sample = getToolsByCategory(cat.id).slice(0, 3).map((x) => localizeTool(x).name).join(' · ');
                  const descKey = `cat_desc_${cat.id}` as keyof typeof t;
                  return (
                    <Link key={cat.id} to={`/${cat.id}`} className="tool-card">
                      <div className="tool-card-top">
                        <span className="tool-card-icon" style={{ color: cat.accent }}>
                          <Icon size={16} />
                        </span>
                        <span className="tool-cat-tag">{cat.count} {t.toolsCountSuffix}</span>
                      </div>
                      <div className="tool-card-name">{t[cat.labelKey] || cat.fallbackLabel}</div>
                      <div className="tool-card-desc">{t[descKey] || cat.description}</div>
                      <div className="tool-card-foot">
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '85%' }}>{sample}</span>
                        <ArrowRight size={13} className="tool-card-arrow" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* POPULAR QUICK LAUNCH */}
              <div className="section-heading-row">
                <div className="section-title">
                  <span className="sxi-dash" />
                  <span>{t.popularWorkspaces}</span>
                </div>
                <Link to="/tools" className="section-meta">{t.allTools} ({TOOLS.length}) →</Link>
              </div>
              <div className="matrix-grid">
                {featuredTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
