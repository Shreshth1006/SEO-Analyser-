import React from 'react';
import './TrendingTopics.css';

function trafficColor(traffic) {
  const num = parseInt(traffic?.replace(/[^0-9]/g, '') || '0');
  if (num >= 50000) return 'traffic--hot';
  if (num >= 10000) return 'traffic--warm';
  if (num >= 1000) return 'traffic--mid';
  return 'traffic--low';
}

export default function TrendingTopics({ trends, selected, onSelect, onScanTOI, loading }) {
  return (
    <div className="section fade-in">
      <div className="section-header">
        <h2 className="section-title">Trending in India</h2>
        <span className="section-badge">Google Trends RSS</span>
        <span className="trends-count">{trends.length} topics</span>
      </div>
      <div className="trends-grid">
        {trends.map((t, i) => (
          <button
            key={i}
            className={`trend-card ${selected?.title === t.title ? 'trend-card--selected' : ''}`}
            onClick={() => onSelect(t)}
          >
            <div className="trend-card-top">
              <span className="trend-rank">#{i + 1}</span>
              <span className={`trend-traffic ${trafficColor(t.traffic)}`}>{t.traffic}</span>
            </div>
            <div className="trend-title">{t.title}</div>
            {t.newsContext && (
              <div className="trend-context">{t.newsContext.split(' | ')[0].slice(0, 80)}…</div>
            )}
            <div className="trend-time">{t.pubDate ? new Date(t.pubDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}</div>
          </button>
        ))}
      </div>
      {selected && (
        <div className="trends-action fade-in">
          <div className="selected-topic-label">
            <span className="dot-pulse">●</span>
            Selected: <strong>{selected.title}</strong>
            <span className={`trend-traffic ${trafficColor(selected.traffic)}`} style={{ marginLeft: 8 }}>{selected.traffic} searches</span>
          </div>
          <button
            className="scan-btn"
            onClick={onScanTOI}
            disabled={loading}
          >
            {loading ? <span className="spin" style={{fontSize:14}}>⟳</span> : '🗞️'}
            {loading ? 'Scanning TOI Sitemap…' : 'Scan TOI Sitemap for This Topic'}
          </button>
        </div>
      )}
    </div>
  );
}
