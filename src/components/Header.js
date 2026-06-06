import React from 'react';
import './Header.css';

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo">
            <span className="logo-toi">TOI</span>
            <span className="logo-sep">×</span>
            <span className="logo-gemini">✦</span>
          </div>
          <div className="header-title-group">
            <h1 className="header-title">SEO Gap Analyzer</h1>
            <p className="header-sub">Google Trends · TOI Sitemap · Gemini AI</p>
          </div>
        </div>
        <div className="header-meta">
          <span className="header-badge">India Edition</span>
          <span className="header-date">{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>
    </header>
  );
}
