import React, { useState } from 'react';
import './ConfigPanel.css';

export default function ConfigPanel({ geminiKey, setGeminiKey, onFetch, loading }) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="config-panel">
      <div className="config-row">
        <div className="config-field">
          <label className="config-label">Gemini API Key</label>
          <div className="config-input-wrap">
            <input
              type={showKey ? 'text' : 'password'}
              className="config-input"
              placeholder="AIzaSy..."
              value={geminiKey}
              onChange={e => setGeminiKey(e.target.value)}
              autoComplete="off"
              spellCheck="false"
            />
            <button
              className="config-toggle"
              type="button"
              onClick={() => setShowKey(s => !s)}
              title={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? '🙈' : '👁'}
            </button>
          </div>
          <p className="config-hint">
            Uses <strong>gemini-2.0-flash</strong> — get your key at{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
              aistudio.google.com
            </a>
          </p>
        </div>
        <button
          className={`fetch-btn ${loading ? 'fetch-btn--loading' : ''}`}
          onClick={onFetch}
          disabled={loading || !geminiKey}
        >
          {loading ? (
            <>
              <span className="btn-spinner spin">⟳</span>
              Fetching…
            </>
          ) : (
            <>
              <span>📡</span>
              Fetch India Trends
            </>
          )}
        </button>
      </div>
    </div>
  );
}
