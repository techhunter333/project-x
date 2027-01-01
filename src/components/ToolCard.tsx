import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryMeta, type RawToolEntry } from '../registry/tools';

export function ToolCard({ tool }: { tool: RawToolEntry }) {
  const { favorites, toggleFavorite, t, localizeTool } = useApp();
  const loc = localizeTool(tool);
  const isFav = favorites.includes(tool.id);
  const cat = getCategoryMeta(tool.categories[0]);
  const Icon = cat?.icon;

  return (
    <Link to={`/tools/${tool.id}`} className="tool-card">
      <div className="tool-card-top">
        <span className="tool-card-icon" style={{ color: cat?.accent }}>
          {Icon && <Icon size={15} />}
        </span>
        <div className="tool-card-actions">
          <span className="tool-cat-tag">{cat ? t[cat.labelKey] : tool.categories[0]}</span>
          <button
            type="button"
            className={`fav-btn ${isFav ? 'is-fav' : ''}`}
            aria-label={isFav ? `Unstar ${loc.name}` : `Star ${loc.name}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(tool.id);
            }}
          >
            <Star size={13} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="tool-card-name">{loc.name}</div>
      <div className="tool-card-desc">{loc.description}</div>

      <div className="tool-card-foot">
        <span>{tool.accepts.length ? tool.accepts.slice(0, 3).join(' ') : t.localEngineLabel}</span>
        <ArrowRight size={13} className="tool-card-arrow" />
      </div>
    </Link>
  );
}
