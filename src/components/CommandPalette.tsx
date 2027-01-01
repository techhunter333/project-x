import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Sun, Moon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryMeta, TOOLS } from '../registry/tools';

export function CommandPalette() {
  const { cmdOpen, setCmdOpen, resolvedTheme, toggleTheme, t, localizeTool } = useApp();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = !q
      ? TOOLS
      : TOOLS.filter((tool) => {
          const loc = localizeTool(tool);
          const hay = `${tool.name} ${tool.description} ${loc.name} ${loc.description} ${tool.id} ${tool.categories.join(' ')} ${tool.accepts.join(' ')}`.toLowerCase();
          return q.split(/\s+/).every((term) => hay.includes(term));
        });
    return list.slice(0, 18);
  }, [query, localizeTool]);

  useEffect(() => {
    if (cmdOpen) {
      setQuery('');
      setSelected(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [cmdOpen]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!cmdOpen) return null;

  const openTool = (id: string) => {
    setCmdOpen(false);
    navigate(`/tools/${id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => (results.length ? (s + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => (results.length ? (s - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[selected]) {
      e.preventDefault();
      openTool(results[selected].id);
    } else if (e.key === 'Escape') {
      setCmdOpen(false);
    }
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCmdOpen(false);
      }}
    >
      <div className="cmd-dialog" onKeyDown={handleKeyDown}>
        <div className="cmd-input-row">
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            className="cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
          <button
            type="button"
            className="sxi-icon-btn"
            style={{ width: 26, height: 26 }}
            onClick={() => setCmdOpen(false)}
            aria-label="Close search"
          >
            <X size={13} />
          </button>
        </div>

        <div className="cmd-results">
          {results.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {t.noResults}
            </div>
          ) : (
            results.map((tool, idx) => {
              const loc = localizeTool(tool);
              const cat = getCategoryMeta(tool.categories[0]);
              const Icon = cat?.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`cmd-item ${idx === selected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setSelected(idx)}
                  onClick={() => openTool(tool.id)}
                >
                  <div className="cmd-item-main">
                    <span className="tool-card-icon" style={{ width: 28, height: 28, color: cat?.accent }}>
                      {Icon && <Icon size={14} />}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="cmd-item-title">{loc.name}</div>
                      <div className="cmd-item-desc">{loc.description}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                    <span className="tool-cat-tag">{cat ? t[cat.labelKey] : tool.categories[0]}</span>
                    <ArrowRight size={13} style={{ color: 'var(--text-muted)' }} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <span>↑↓</span>
            <span>↵ {t.openTool}</span>
            <span>Esc</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ height: 24, padding: '0 0.5rem', fontSize: '0.68rem' }}
            onClick={() => {
              toggleTheme();
              setCmdOpen(false);
            }}
          >
            {resolvedTheme === 'dark' ? <Sun size={11} /> : <Moon size={11} />}
            {t.themeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
