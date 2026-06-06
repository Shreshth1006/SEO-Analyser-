import React, { useState } from 'react';
import './SEOGapReport.css';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };
const TYPE_LABEL = {
  primary: 'Primary',
  secondary: 'Secondary',
  LSI: 'LSI',
  entity: 'Entity',
  'long-tail': 'Long-tail',
};

function UrgencyMeter({ score }) {
  const pct = (score / 10) * 100;
  const color = score >= 8 ? '#dc2626' : score >= 5 ? '#f59e0b' : '#16a34a';
  return (
    <div className="urgency-wrap">
      <div className="urgency-label-row">
        <span className="urgency-label">Urgency Score</span>
        <span className="urgency-score" style={{ color }}>{score}/10</span>
      </div>
      <div className="urgency-track">
        <div className="urgency-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function SEOGapReport({ report, toiArticle, trend }) {
  const [activeTab, setActiveTab] = useState('keywords');
  const [copied, setCopied] = useState(false);

  const sortedKeywords = [...(report.missingKeywords || [])].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );

  const handleCopy = () => {
    const text = JSON.stringify(report, null, 2);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const TABS = [
    { id: 'keywords', label: `Missing Keywords (${report.missingKeywords?.length || 0})` },
    { id: 'entities', label: `Missing Entities (${report.missingEntities?.length || 0})` },
    { id: 'rivals', label: `Rival Keywords (${report.topKeywordsInRivals?.length || 0})` },
    { id: 'headlines', label: 'Suggested Headlines' },
  ];

  return (
    <div className="gap-report fade-in">
      <div className="report-header">
        <div className="report-header-top">
          <div className="report-icon">✦</div>
          <div>
            <h2 className="report-title">SEO Gap Analysis</h2>
            <div className="report-meta">
              <span className="report-topic">{trend?.title}</span>
              <span className="report-sep">→</span>
              <span className="report-article">{toiArticle?.title?.slice(0, 60) || 'TOI Article'}…</span>
            </div>
          </div>
          <button className="copy-btn" onClick={handleCopy} title="Copy full JSON report">
            {copied ? '✓ Copied' : '⎘ Copy JSON'}
          </button>
        </div>
        <div className="report-summary">{report.summary}</div>
        <UrgencyMeter score={report.urgencyScore || 5} />
        {report.urgencyReason && (
          <p className="urgency-reason">{report.urgencyReason}</p>
        )}
      </div>

      <div className="report-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`report-tab ${activeTab === tab.id ? 'report-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="report-content">
        {activeTab === 'keywords' && (
          <div className="keywords-list">
            {sortedKeywords.map((kw, i) => (
              <div key={i} className={`keyword-card keyword-card--${kw.priority}`}>
                <div className="keyword-card-top">
                  <div className="keyword-main">
                    <span className="keyword-text">"{kw.keyword}"</span>
                    <span className={`kw-priority kw-priority--${kw.priority}`}>
                      {PRIORITY_LABEL[kw.priority]}
                    </span>
                    <span className="kw-type">{TYPE_LABEL[kw.type] || kw.type}</span>
                  </div>
                  <span className={`kw-placement kw-placement--${kw.suggestedPlacement?.replace(/\s/g, '-')}`}>
                    → {kw.suggestedPlacement}
                  </span>
                </div>
                <p className="keyword-reason">{kw.reason}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'entities' && (
          <div className="entities-list">
            {(report.missingEntities || []).map((e, i) => (
              <div key={i} className="entity-card">
                <div className="entity-header">
                  <span className="entity-name">{e.entity}</span>
                  <span className={`entity-type entity-type--${e.entityType}`}>{e.entityType}</span>
                </div>
                <p className="entity-context">{e.context}</p>
              </div>
            ))}
            {(!report.missingEntities || report.missingEntities.length === 0) && (
              <div className="report-empty">No missing entities identified.</div>
            )}
          </div>
        )}

        {activeTab === 'rivals' && (
          <div className="rivals-section">
            <p className="rivals-intro">All keywords detected in the top 3 rival articles' titles and snippets:</p>
            <div className="rivals-cloud">
              {(report.topKeywordsInRivals || []).map((kw, i) => (
                <span key={i} className="rival-tag">{kw}</span>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'headlines' && (
          <div className="headlines-list">
            <p className="headlines-intro">SEO-optimized headline suggestions for the TOI article:</p>
            {(report.titleSuggestions || []).map((h, i) => (
              <div key={i} className="headline-card">
                <div className="headline-num">{i + 1}</div>
                <div className="headline-text">"{h}"</div>
                <button
                  className="headline-copy"
                  onClick={() => navigator.clipboard.writeText(h)}
                  title="Copy headline"
                >
                  ⎘
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
