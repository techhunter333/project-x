import { Link, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Globe,
  Grid,
  Home,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LOCALES, type LocaleCode } from '../i18n/translations';
import { CATEGORIES, TOOLS } from '../registry/tools';

export function Header() {
  const {
    resolvedTheme,
    toggleTheme,
    setCmdOpen,
    locale,
    setLocale,
    t,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed
  } = useApp();
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent);

  return (
    <header className="sxi-header">
      <div className="sxi-header-inner" style={{ maxWidth: '100%', paddingInline: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <button
            type="button"
            className="sxi-icon-btn sxi-mobile-menu-btn"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileSidebarOpen ? <X size={15} /> : <Menu size={15} />}
          </button>

          <button
            type="button"
            className="sxi-icon-btn sxi-desktop-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar width"
          >
            {sidebarCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
          </button>

          <Link to="/" className="sxi-brand" aria-label="Project X Home">
            <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="2" fill="var(--btn-primary-bg)" />
              <path
                d="M7 24L25 8M11 8L21 24"
                stroke="var(--btn-primary-fg)"
                strokeWidth="2.4"
                strokeLinecap="square"
              />
              <rect x="24" y="23" width="3" height="2" fill="#ef4444" />
            </svg>
            <span data-no-translate="true">Project X</span>
            <span className="sxi-brand-badge">{TOOLS.length} {t.toolsCountSuffix}</span>
          </Link>
        </div>

        <div className="sxi-header-actions">
          <span className="privacy-pill" title={t.localBadge}>
            <ShieldCheck size={12} />
            <span className="cmd-label">{t.zeroUploads}</span>
          </span>

          <button
            type="button"
            className="sxi-cmd-trigger"
            onClick={() => setCmdOpen(true)}
            aria-label="Open Command Palette"
          >
            <Search size={13} />
            <span className="cmd-label">{t.commandBar}</span>
            <kbd className="sxi-kbd">{isMac ? '⌘K' : 'Ctrl+K'}</kbd>
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Globe size={13} className="sxi-lang-globe" style={{ color: 'var(--text-muted)' }} />
            <select
              className="sxi-lang-select"
              data-no-translate="true"
              aria-label="Select language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as LocaleCode)}
            >
              {LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeName} ({loc.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="sxi-icon-btn"
            onClick={toggleTheme}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode (T)`}
            aria-label="Toggle color theme"
          >
            {resolvedTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Sidebar() {
  const { t, favorites, recentIds, sidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } = useApp();
  const location = useLocation();
  const closeMobile = () => setMobileSidebarOpen(false);

  const navItems = [
    { to: '/', label: t.home, icon: Home, count: undefined },
    { to: '/tools', label: t.allTools, icon: Grid, count: TOOLS.length },
    { to: '/favorites', label: t.favorites, icon: Star, count: favorites.length || undefined },
    { to: '/recent', label: t.recent, icon: Clock, count: recentIds.length || undefined },
    { to: '/settings', label: t.settings, icon: Settings, count: undefined }
  ];

  return (
    <>
      <div
        className={`sxi-sidebar-backdrop ${mobileSidebarOpen ? 'is-open' : ''}`}
        onClick={closeMobile}
      />
      <aside
        className={`sxi-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''} ${mobileSidebarOpen ? 'is-mobile-open' : ''}`}
        aria-label="Primary Sidebar"
      >
        <div className="sxi-sidebar-group">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`sxi-side-link ${active ? 'is-active' : ''}`}
                title={item.label}
                onClick={closeMobile}
              >
                <span className="sxi-side-icon">
                  <Icon size={13} />
                </span>
                <span className="sxi-side-text">{item.label}</span>
                {item.count !== undefined && <span className="sxi-side-count">{item.count}</span>}
              </Link>
            );
          })}
        </div>

        <div className="sxi-sidebar-group" style={{ marginBottom: 0 }}>
          <div className="sxi-sidebar-label">
            <span>{t.toolsHeading}</span>
            <span>12</span>
          </div>
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const path = `/${cat.id}`;
            const active = location.pathname === path;
            const label = t[cat.labelKey] || cat.fallbackLabel;
            return (
              <Link
                key={cat.id}
                to={path}
                className={`sxi-side-link ${active ? 'is-active' : ''}`}
                title={`${label} (${cat.count})`}
                onClick={closeMobile}
              >
                <span className="sxi-side-icon" style={{ color: cat.accent }}>
                  <Icon size={13} />
                </span>
                <span className="sxi-side-text">{label}</span>
                <span className="sxi-side-count">{cat.count}</span>
                <ChevronRight size={12} className="sxi-side-chev" />
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}

export function Footer() {
  const { t } = useApp();
  return (
    <footer className="sxi-footer">
      <div className="sxi-footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="sxi-dash" />
          <strong style={{ color: 'var(--text-main)', fontWeight: 600 }} data-no-translate="true">Project X</strong>
          <span>·</span>
          <span>{t.heroEyebrow}</span>
        </div>
        <div className="mono" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/about">{t.aboutLabel}</Link>
          <Link to="/privacy">{t.privacyLabel}</Link>
          <Link to="/terms">{t.termsLabel}</Link>
          <Link to="/contact">{t.contactLabel}</Link>
          <span>{t.zeroBytesUploaded}</span>
        </div>
      </div>
    </footer>
  );
}
