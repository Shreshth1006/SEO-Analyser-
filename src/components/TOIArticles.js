import React, { useState } from 'react';
import './TOIArticles.css';

export default function TOIArticles({ articles, selected, onSelect, trend, onAnalyze, loading }) {
  const [filter, setFilter] = useState('');

  const filtered = filter
    ? articles.filter(a =>
        a.title.toLowerCase().includes(filter.toLowerCase()) ||
        a.url.toLowerCase().includes(filter.toLowerCase())
      )
    : articles;

  return (
    <div className="section fade-in">
      <div className="section-header">
        <h2 className="section-title">TOI articles found</h2>
        <span className="section-badge">{articles.length} articles</span>
        {trend && (
          <span className="toi-topic-badge">for "{trend.title}"</span>
        )}
      </div>

      <div className="toi-search-wrap">
        <input
          type="text"
          className="toi-search"
          placeholder="Filter articles by title or keyword…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        {filter && (
          <button className="toi-clear" onClick={() => setFilter('')}>✕</button>
        )}
      </div>

      <div className="toi-list">
        {filtered.length === 0 && (
          <div className="toi-empty">No articles match your filter.</div>
        )}
        {filtered.map((a, i) => (
          <button
            key={i}
            className={`toi-row ${selected?.url === a.url ? 'toi-row--selected' : ''}`}
            onClick={() => onSelect(a)}
          >
            <div className="toi-row-left">
              <div className="toi-row-indicator" />
            </div>
            <div className="toi-row-body">
              <div className="toi-row-title">{a.title || 'TOI Article'}</div>
              <div className="toi-row-url">{a.url.replace('https://timesofindia.indiatimes.com', '').slice(0, 80)}…</div>
              {a.lastmod && (
                <div className="toi-row-time">
                  Updated: {new Date(a.lastmod).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                </div>
              )}
            </div>
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="toi-row-link"
              onClick={e => e.stopPropagation()}
              title="Open article"
            >
              ↗
            </a>
          </button>
        ))}
      </div>

      {selected && (
        <div className="toi-action fade-in">
          <div className="toi-selected-label">
            <span className="toi-selected-dot">●</span>
            Ready to analyze: <strong>{selected.title || 'Selected article'}</strong>
          </div>
          <button
            className="analyze-btn"
            onClick={onAnalyze}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spin" style={{ fontSize: 15 }}>⟳</span>
                Gemini analyzing…
              </>
            ) : (
              <>
                <span>✦</span>
                Run SEO Gap Analysis
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
