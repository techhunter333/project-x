import { Component, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Star } from 'lucide-react';
import { getCategoryMeta, getToolById, getToolsByCategory } from '../registry/tools';
import { useApp } from '../context/AppContext';
import { ToolCard } from '../components/ToolCard';
import { ToolInfoSection } from '../components/ToolInfoSection';
import { ToolEngineRouter } from '../tools/ToolEngineRouter';

interface ErrorBoundaryProps {
  resetKey: string;
  children: ReactNode;
}
interface ErrorBoundaryState {
  error: string | null;
}
class ToolErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(err: Error): ErrorBoundaryState {
    return { error: err?.message || 'Unexpected tool error.' };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Error is displayed inline to the user without crashing the page.
  }

  render() {
    if (this.state.error) {
      return (
        <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
          <div className="sxi-alert is-error" style={{ width: '100%' }}>
            Tool workspace error: {this.state.error}
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => this.setState({ error: null })}>
            Reset Tool Workspace
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ToolPage() {
  const { toolId } = useParams();
  const tool = toolId ? getToolById(toolId) : undefined;
  const { favorites, toggleFavorite, recordRecent, t, localizeTool } = useApp();
  const loc = tool ? localizeTool(tool) : undefined;
  const currentToolId = tool?.id;
  const currentToolTitle = loc?.name;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (currentToolId) {
      recordRecent(currentToolId);
    }
  }, [currentToolId, recordRecent]);

  useEffect(() => {
    if (currentToolTitle) {
      document.title = `${currentToolTitle} — Project X`;
    }
    return () => {
      document.title = 'Project X — 552 Local-First Browser Tools';
    };
  }, [currentToolTitle]);

  if (!tool) {
    return (
      <div className="container tool-page">
        <div className="tool-workspace" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.35rem', marginBottom: '0.5rem' }}>
            Tool Not Found
          </h1>
          <p style={{ marginBottom: '1.25rem' }}>The requested utility does not exist in Project X.</p>
          <Link to="/tools" className="btn btn-primary">
            <ArrowLeft size={14} /> Browse All Tools
          </Link>
        </div>
      </div>
    );
  }

  const cat = getCategoryMeta(tool.categories[0]);
  const Icon = cat?.icon;
  const isFav = favorites.includes(tool.id);
  const related = cat
    ? getToolsByCategory(cat.id).filter((x) => x.id !== tool.id).slice(0, 6)
    : [];

  return (
    <div className="container tool-page">
      <div className="tool-breadcrumb">
        <div className="tool-breadcrumb-left">
          <Link to="/tools" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={13} /> {t.allTools}
          </Link>
          <span>/</span>
          {cat && <Link to={`/${cat.id}`}>{t[cat.labelKey]}</Link>}
          <span>/</span>
          <span style={{ color: 'var(--text-main)' }}>{loc?.name}</span>
        </div>

        <span className="privacy-pill">
          <ShieldCheck size={12} />
          {t.localBadge}
        </span>
      </div>

      <div className="tool-header-card">
        <div className="tool-title-block">
          <h1>
            <span className="tool-card-icon" style={{ width: 34, height: 34, color: cat?.accent }}>
              {Icon && <Icon size={17} />}
            </span>
            {loc?.name}
          </h1>
          <p>{loc?.description}</p>
        </div>

        <div className="toolbar-row">
          {tool.categories.map((cid) => {
            const cm = getCategoryMeta(cid);
            return cm ? (
              <Link key={cid} to={`/${cid}`} className="tool-cat-tag" style={{ padding: '4px 8px' }}>
                {t[cm.labelKey]}
              </Link>
            ) : null;
          })}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleFavorite(tool.id)}>
            <Star size={13} fill={isFav ? 'var(--accent-amber)' : 'none'} color={isFav ? 'var(--accent-amber)' : 'currentColor'} />
            {isFav ? t.starredLabel : t.starLabel}
          </button>
        </div>
      </div>

      <div className="tool-workspace">
        <ToolErrorBoundary resetKey={tool.id}>
          <Suspense
            fallback={
              <div className="mono" style={{ padding: '2.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t.loadingEngine}
              </div>
            }
          >
            <ToolEngineRouter key={tool.id} tool={tool} />
          </Suspense>
        </ToolErrorBoundary>
      </div>

      {loc && <ToolInfoSection tool={tool} localizedTool={loc} category={cat} />}

      {related.length > 0 && cat && (
        <div style={{ marginTop: '2.25rem' }}>
          <div className="section-heading-row" style={{ marginTop: 0 }}>
            <div className="section-title">
              <span className="sxi-dash" />
              <span>{t.moreInLabel} {t[cat.labelKey]}</span>
            </div>
            <Link to={`/${cat.id}`} className="section-meta">{t.allTools} ({cat.count}) →</Link>
          </div>
          <div className="matrix-grid">
            {related.map((r) => <ToolCard key={r.id} tool={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}
