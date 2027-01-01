import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Clock, Download, FileText, Globe, Moon, Search, Settings, Star, Sun, Trash2 } from 'lucide-react';
import { ToolCard } from '../components/ToolCard';
import { useApp, type ThemeMode } from '../context/AppContext';
import { LOCALES } from '../i18n/translations';
import {
  CATEGORIES,
  TOOLS,
  getCategoryMeta,
  getToolsByCategory,
  matchToolsForFile,
  searchTools,
  type CategoryId
} from '../registry/tools';
import { formatBytes } from '../utils/fileHelpers';

// 1. ALL 552 TOOLS DIRECTORY
export function AllToolsPage() {
  const { t, localizeTool } = useApp();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = !q
      ? TOOLS
      : TOOLS.filter((tool) => {
          const loc = localizeTool(tool);
          const hay = `${tool.name} ${tool.description} ${loc.name} ${loc.description} ${tool.id} ${tool.categories.join(' ')}`.toLowerCase();
          return q.split(/\s+/).every((term) => hay.includes(term));
        });
    return catFilter === 'all' ? base : base.filter((x) => x.categories.includes(catFilter));
  }, [query, catFilter, localizeTool]);

  return (
    <div className="container tool-page">
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>{t.allTools} ({TOOLS.length})</h1>
          <p>Complete directory across all 12 categories — every tool runs locally in your browser.</p>
        </div>
        <div className="page-search-wrap">
          <Search size={14} className="hero-search-icon" />
          <input
            className="hero-search-input"
            style={{ height: 36 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
        </div>
      </div>

      <div className="filter-bar">
        <div className="cat-tabs">
          <button type="button" className={`tab-btn ${catFilter === 'all' ? 'is-active' : ''}`} onClick={() => setCatFilter('all')}>
            {t.allTools} <span className="tab-count">{TOOLS.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" className={`tab-btn ${catFilter === c.id ? 'is-active' : ''}`} onClick={() => setCatFilter(c.id)}>
              {t[c.labelKey]} <span className="tab-count">{c.count}</span>
            </button>
          ))}
        </div>
        <span className="section-meta">{t.showingLabel} {list.length} {t.toolsCountSuffix}</span>
      </div>

      <div className="matrix-grid">
        {list.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
      </div>
    </div>
  );
}

// 2. CATEGORY PAGE (/:category)
export function CategoryPage() {
  const { category } = useParams();
  const { t, localizeTool } = useApp();
  const [query, setQuery] = useState('');
  const meta = category ? getCategoryMeta(category) : undefined;

  useEffect(() => {
    setQuery('');
  }, [category]);

  const items = useMemo(() => {
    if (!meta) return [];
    const base = getToolsByCategory(meta.id);
    if (!query.trim()) return base;
    const q = query.trim().toLowerCase();
    return base.filter((x) => {
      const loc = localizeTool(x);
      return `${x.name} ${x.description} ${loc.name} ${loc.description} ${x.id}`.toLowerCase().includes(q);
    });
  }, [meta, query, localizeTool]);

  if (!meta) {
    return (
      <div className="container tool-page">
        <div className="panel-box" style={{ textAlign: 'center', padding: '2.5rem' }}>
          Category not found. <Link to="/" style={{ textDecoration: 'underline' }}>Return Home</Link>
        </div>
      </div>
    );
  }

  const Icon = meta.icon;

  return (
    <div className="container tool-page">
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>
            <span className="tool-card-icon" style={{ width: 34, height: 34, color: meta.accent }}>
              <Icon size={17} />
            </span>
            {t[meta.labelKey]} ({meta.count})
          </h1>
          <p>{t[`cat_desc_${meta.id}` as keyof typeof t] || meta.description}</p>
        </div>
        <div className="page-search-wrap">
          <Search size={14} className="hero-search-icon" />
          <input
            className="hero-search-input"
            style={{ height: 36 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
        </div>
      </div>

      <div className="matrix-grid">
        {items.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
      </div>
    </div>
  );
}

// 3. FAVORITES PAGE
export function FavoritesPage() {
  const { favorites, t } = useApp();
  const favTools = favorites.map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="container tool-page">
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>
            <span className="tool-card-icon" style={{ width: 34, height: 34, color: 'var(--accent-amber)' }}>
              <Star size={17} />
            </span>
            {t.favorites} ({favTools.length})
          </h1>
          <p>Your starred tools pinned locally in this browser for instant access.</p>
        </div>
      </div>

      {favTools.length === 0 ? (
        <div className="panel-box" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p>No starred tools yet. Click the star icon on any tool card to pin it here.</p>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/tools" className="btn btn-primary btn-sm">{t.browseAllTools}</Link>
          </div>
        </div>
      ) : (
        <div className="matrix-grid">
          {favTools.map((tool) => tool && <ToolCard key={tool.id} tool={tool} />)}
        </div>
      )}
    </div>
  );
}

// 4. RECENT PAGE (Tools + Session Files)
export function RecentPage() {
  const { recentIds, recentFiles, clearRecentTools, clearRecentFiles, setStagedFile, t, localizeTool } = useApp();
  const navigate = useNavigate();
  const recentTools = recentIds.map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="container tool-page">
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>
            <span className="tool-card-icon" style={{ width: 34, height: 34, color: 'var(--accent-blue-ink)' }}>
              <Clock size={17} />
            </span>
            {t.recent}
          </h1>
          <p>Recently opened tools and local files kept in your browser session.</p>
        </div>
        <div className="toolbar-row">
          {recentTools.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearRecentTools}>
              <Trash2 size={12} /> {t.clearHistory}
            </button>
          )}
          {recentFiles.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearRecentFiles}>
              <Trash2 size={12} /> Clear Files
            </button>
          )}
        </div>
      </div>

      {recentFiles.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <div className="section-heading-row" style={{ marginTop: 0 }}>
            <div className="section-title">
              <FileText size={14} style={{ color: 'var(--accent-blue-ink)' }} />
              <span>Recent Session Files ({recentFiles.length})</span>
            </div>
          </div>
          <div className="file-list">
            {recentFiles.map((entry) => {
              const suggestions = matchToolsForFile(entry.file).slice(0, 3);
              return (
                <div key={entry.id} className="file-row" style={{ flexWrap: 'wrap' }}>
                  <div className="file-row-info">
                    <FileText size={14} style={{ color: 'var(--accent-blue-ink)' }} />
                    <span className="file-row-name">{entry.name}</span>
                    <span className="file-row-meta">{formatBytes(entry.size)}</span>
                  </div>
                  <div className="toolbar-row">
                    {suggestions.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setStagedFile(entry.file);
                          navigate(`/tools/${tool.id}`);
                        }}
                      >
                        {localizeTool(tool).name} <ArrowRight size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="section-heading-row" style={{ marginTop: 0 }}>
        <div className="section-title">
          <span className="sxi-dash" />
          <span>{t.recentlyUsed} ({recentTools.length})</span>
        </div>
      </div>

      {recentTools.length === 0 ? (
        <div className="panel-box" style={{ textAlign: 'center', padding: '2.5rem' }}>
          No recently used tools yet. Open any tool to start tracking locally.
        </div>
      ) : (
        <div className="matrix-grid">
          {recentTools.map((tool) => tool && <ToolCard key={tool.id} tool={tool} />)}
        </div>
      )}
    </div>
  );
}

// 5. SETTINGS PAGE (Theme, 28 Languages, Recent Files, Sidebar, Local Data)
export function SettingsPage() {
  const {
    themeMode,
    setThemeMode,
    locale,
    setLocale,
    t,
    keepRecentFiles,
    setKeepRecentFiles,
    trackRecentTools,
    setTrackRecentTools,
    sidebarCollapsed,
    setSidebarCollapsed,
    recentFiles,
    clearRecentFiles,
    clearRecentTools,
    exportLocalData,
    resetAllLocalData
  } = useApp();

  return (
    <div className="container tool-page" style={{ maxWidth: 960 }}>
      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>
            <span className="tool-card-icon" style={{ width: 34, height: 34 }}>
              <Settings size={17} />
            </span>
            {t.settingsTitle}
          </h1>
          <p>Customize theme, 28 interface languages (with RTL), sidebar behavior, and local browser storage.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        {/* THEME */}
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{t.themeLabel}</div>
              <div style={{ fontSize: '0.78rem' }}>Architectural dark default, crisp light mode, or follow OS.</div>
            </div>
            <div className="toolbar-row">
              {(['dark', 'light', 'system'] as ThemeMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`tab-btn ${themeMode === m ? 'is-active' : ''}`}
                  onClick={() => setThemeMode(m)}
                >
                  {m === 'dark' ? <Moon size={12} /> : m === 'light' ? <Sun size={12} /> : null}
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 28 LANGUAGES */}
        <div className="settings-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontWeight: 600 }}>
            <Globe size={15} style={{ color: 'var(--accent-blue-ink)' }} />
            <span>{t.languageLabel}</span>
          </div>
          <div className="locale-grid" data-no-translate="true">
            {LOCALES.map((loc) => (
              <button
                key={loc.code}
                type="button"
                className={`locale-pill ${locale === loc.code ? 'is-active' : ''}`}
                onClick={() => setLocale(loc.code)}
              >
                <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>{loc.nativeName}</span>
                <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {loc.name} · {loc.code.toUpperCase()}{loc.rtl ? ' · RTL' : ''}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* RECENT FILES & SIDEBAR */}
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{t.recentFilesLabel}</div>
              <div style={{ fontSize: '0.78rem' }}>Temporarily keep dropped files in memory ({recentFiles.length} stored) to pass between tools without re-selecting.</div>
            </div>
            <div className="toolbar-row">
              <button type="button" className={`tab-btn ${keepRecentFiles ? 'is-active' : ''}`} onClick={() => setKeepRecentFiles(!keepRecentFiles)}>
                {keepRecentFiles ? 'Enabled' : 'Disabled'}
              </button>
              {recentFiles.length > 0 && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearRecentFiles}>Clear</button>
              )}
            </div>
          </div>

          <div className="settings-row" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
            <div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>Track recently used tools</div>
              <div style={{ fontSize: '0.78rem' }}>Show recently opened tools on the Home and Recent pages.</div>
            </div>
            <div className="toolbar-row">
              <button type="button" className={`tab-btn ${trackRecentTools ? 'is-active' : ''}`} onClick={() => setTrackRecentTools(!trackRecentTools)}>
                {trackRecentTools ? 'Enabled' : 'Disabled'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearRecentTools}>{t.clearHistory}</button>
            </div>
          </div>

          <div className="settings-row" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
            <div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{t.sidebarLabel}</div>
              <div style={{ fontSize: '0.78rem' }}>Switch between expanded category labels and compact icon rail on desktop.</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
              {sidebarCollapsed ? 'Compact Rail' : 'Expanded Sidebar'}
            </button>
          </div>
        </div>

        {/* LOCAL DATA */}
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{t.localDataLabel}</div>
              <div style={{ fontSize: '0.78rem' }}>Everything is stored exclusively in your browser localStorage. Zero cloud telemetry.</div>
            </div>
            <div className="toolbar-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={exportLocalData}>
                <Download size={13} /> {t.exportData}
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={resetAllLocalData}>
                <Trash2 size={13} /> {t.resetAll}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
