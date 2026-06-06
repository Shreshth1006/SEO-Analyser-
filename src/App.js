import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import StepTracker from './components/StepTracker';
import TrendingTopics from './components/TrendingTopics';
import TOIArticles from './components/TOIArticles';
import SEOGapReport from './components/SEOGapReport';
import './App.css';

const STEPS = [
  { id: 1, label: 'Fetch Trends', icon: '📡' },
  { id: 2, label: 'Scan TOI Sitemap', icon: '🗞️' },
  { id: 3, label: 'Match Articles', icon: '🔗' },
  { id: 4, label: 'Gemini Analysis', icon: '✦' },
];

const GEMINI_PROMPT_TEMPLATE = (trendingTopic, topWebArticles, toiArticle) => `
You are a senior SEO analyst and digital editor for an Indian English-language news publication.

Your task is to do a detailed, granular SEO keyword gap analysis.

===== CONTEXT =====
TRENDING TOPIC (currently viral in India on Google Trends):
"${trendingTopic.title}"
Approximate search volume: ${trendingTopic.traffic}
Related news context: ${trendingTopic.newsContext}

===== TOP-RANKING WEB ARTICLES FOR THIS TOPIC =====
(These are the articles that rank #1, #2, #3 on Google for this trending topic right now)

Article 1:
Title: "${topWebArticles[0]?.title || 'N/A'}"
URL: ${topWebArticles[0]?.url || 'N/A'}
Snippet/Description: ${topWebArticles[0]?.snippet || 'N/A'}

Article 2:
Title: "${topWebArticles[1]?.title || 'N/A'}"
URL: ${topWebArticles[1]?.url || 'N/A'}
Snippet/Description: ${topWebArticles[1]?.snippet || 'N/A'}

Article 3:
Title: "${topWebArticles[2]?.title || 'N/A'}"
URL: ${topWebArticles[2]?.url || 'N/A'}
Snippet/Description: ${topWebArticles[2]?.snippet || 'N/A'}

===== TOI (TIMES OF INDIA) ARTICLE TO ANALYZE =====
Title: "${toiArticle.title}"
URL: ${toiArticle.url}
Published: ${toiArticle.lastmod || 'Today'}
Snippet: ${toiArticle.snippet || 'Not available'}

===== YOUR TASK =====
Analyze the TOI article against the top 3 ranking articles for this trending topic.

Return ONLY a valid JSON object (no markdown, no explanation outside JSON) with this exact structure:

{
  "missingKeywords": [
    {
      "keyword": "exact keyword or phrase",
      "type": "primary | secondary | LSI | entity | long-tail",
      "priority": "high | medium | low",
      "reason": "1-2 sentence explanation of why this keyword matters and where it appears in top articles",
      "suggestedPlacement": "title | first paragraph | subheading | body | meta description | image alt"
    }
  ],
  "missingEntities": [
    {
      "entity": "full proper name, organization, place, or person name",
      "entityType": "person | organization | place | event | product | statistic",
      "context": "brief context — why this entity is important to the topic"
    }
  ],
  "titleSuggestions": [
    "Suggested SEO-optimized headline 1 (include primary keyword naturally)",
    "Suggested SEO-optimized headline 2 (question format for featured snippet)",
    "Suggested SEO-optimized headline 3 (with location or number hook)"
  ],
  "topKeywordsInRivals": [
    "keyword1", "keyword2", "keyword3", "keyword4", "keyword5",
    "keyword6", "keyword7", "keyword8", "keyword9", "keyword10"
  ],
  "urgencyScore": 1-10,
  "urgencyReason": "Why this gap is urgent or not urgent to fix",
  "summary": "2-3 sentence executive summary of the overall SEO gap situation for this TOI article"
}

RULES:
- missingKeywords: list minimum 8, maximum 15 keywords. Include exact match keywords, partial match, synonyms, abbreviations (e.g. if topic is about ED — Enforcement Directorate — include both "ED" and "Enforcement Directorate"), short forms, long-tail variants.
- missingEntities: list every named person (full name + short name e.g. "Narendra Modi" AND "PM Modi"), every organization, every place, every event name that appears in the rival articles but NOT in the TOI headline/snippet.
- topKeywordsInRivals: list ALL keywords you detect in the rival articles' titles and snippets — every word that is part of the topic, including common phrases, names, dates, numbers.
- titleSuggestions: must be natural English, publishable as-is.
- urgencyScore: 10 = trending right now, must fix immediately. 1 = low traffic topic, not critical.
- Be precise, journalistic, and specific to Indian English-language news SEO.
`.trim();

export default function App() {
  const geminiKey = process.env.REACT_APP_GEMINI_API_KEY || '';
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [trends, setTrends] = useState([]);
  const [selectedTrend, setSelectedTrend] = useState(null);
  const [toiArticles, setToiArticles] = useState([]);
  const [selectedTOI, setSelectedTOI] = useState(null);
  const [webArticles, setWebArticles] = useState([]);
  const [gapReport, setGapReport] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Try multiple CORS proxies in order until one works
  const proxyFetch = useCallback(async (targetUrl) => {
    const proxies = [
      async (url) => {
        const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error('corsproxy.io failed');
        const text = await res.text();
        return { contents: text };
      },
      async (url) => {
        const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error('allorigins failed');
        return res.json();
      },
      async (url) => {
        const res = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error('codetabs failed');
        const text = await res.text();
        return { contents: text };
      },
    ];
    for (const proxy of proxies) {
      try {
        return await proxy(targetUrl);
      } catch {
        continue;
      }
    }
    throw new Error('All CORS proxies failed. Try again in a moment.');
  }, []);

  const fetchTrends = useCallback(async () => {
    if (!geminiKey) { setError('REACT_APP_GEMINI_API_KEY is not set in your .env file.'); return; }
    setLoading(true); setError(''); setStep(1);
    setTrends([]); setToiArticles([]); setSelectedTrend(null); setSelectedTOI(null); setGapReport(null); setWebArticles([]);
    try {
      const data = await proxyFetch('https://trends.google.com/trending/rss?geo=IN');
      const parser = new DOMParser();
      const xml = parser.parseFromString(data.contents, 'text/xml');
      const items = [...xml.querySelectorAll('item')];
      const parsed = items.slice(0, 12).map(item => ({
        title: item.querySelector('title')?.textContent || '',
        traffic: item.querySelector('approx_traffic')?.textContent || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        newsContext: [...item.querySelectorAll('news_item_title')].map(n => n.textContent).join(' | '),
        newsLinks: [...item.querySelectorAll('news_item_url')].map(n => n.textContent),
        picture: item.querySelector('picture')?.textContent || '',
      }));
      setTrends(parsed);
      setStep(2);
    } catch (e) {
      setError(`Failed to fetch Google Trends: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [geminiKey, proxyFetch]);

  const fetchTOISitemap = useCallback(async () => {
    if (!selectedTrend) { setError('Select a trending topic first.'); return; }
    setLoading(true); setError(''); setToiArticles([]); setSelectedTOI(null); setGapReport(null); setWebArticles([]);
    try {
      const data = await proxyFetch('https://timesofindia.indiatimes.com/sitemap/today');
      const parser = new DOMParser();
      const xml = parser.parseFromString(data.contents, 'text/xml');
      const urlNodes = [...xml.querySelectorAll('url')];
      const keyword = selectedTrend.title.toLowerCase();
      const words = keyword.split(/\s+/).filter(w => w.length > 2);

      const allArticles = urlNodes.map(node => ({
        url: node.querySelector('loc')?.textContent || '',
        lastmod: node.querySelector('lastmod')?.textContent || '',
        title: decodeURIComponent((node.querySelector('loc')?.textContent || '').split('/').pop().replace(/-/g, ' ').replace(/articleshow.*/, '').trim()),
        snippet: '',
      })).filter(a => a.url.includes('articleshow'));

      const matched = allArticles.filter(a => {
        const t = a.url.toLowerCase() + ' ' + a.title.toLowerCase();
        return words.some(w => t.includes(w));
      });

      const displayed = matched.length > 0 ? matched.slice(0, 20) : allArticles.slice(0, 20);
      setToiArticles(displayed);
      setStep(3);
    } catch (e) {
      setError(`Failed to fetch TOI sitemap: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [selectedTrend, proxyFetch]);

  const fetchWebArticles = useCallback(async (topic) => {
    try {
      const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-IN&gl=IN&ceid=IN:en`;
      const data = await proxyFetch(searchUrl);
      const parser = new DOMParser();
      const xml = parser.parseFromString(data.contents, 'text/xml');
      const items = [...xml.querySelectorAll('item')].slice(0, 5);
      return items.map(item => ({
        title: item.querySelector('title')?.textContent?.replace(/ - .*$/, '') || '',
        url: item.querySelector('link')?.textContent || '',
        snippet: item.querySelector('description')?.textContent?.replace(/<[^>]+>/g, '') || '',
        source: item.querySelector('source')?.textContent || '',
      })).filter(a => !a.url.includes('timesofindia'));
    } catch {
      return [];
    }
  }, [proxyFetch]);

  const runAnalysis = useCallback(async () => {
    if (!selectedTOI || !selectedTrend) { setError('Select both a trend and a TOI article.'); return; }
    if (!geminiKey) { setError('Gemini API key is required.'); return; }
    setAnalysisLoading(true); setError(''); setGapReport(null); setStep(4);

    try {
      const articles = await fetchWebArticles(selectedTrend.title);
      const topThree = articles.slice(0, 3);
      setWebArticles(topThree);

      const prompt = GEMINI_PROMPT_TEMPLATE(selectedTrend, topThree, selectedTOI);

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              topP: 0.8,
              maxOutputTokens: 10000,
            },
          }),
        }
      );

      if (!geminiRes.ok) {
        const errJson = await geminiRes.json();
        throw new Error(errJson?.error?.message || 'Gemini API error');
      }

      const geminiJson = await geminiRes.json();
      const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      setGapReport(parsed);
    } catch (e) {
      setError(`Analysis failed: ${e.message}. Check your Gemini API key and try again.`);
      setStep(3);
    } finally {
      setAnalysisLoading(false);
    }
  }, [selectedTOI, selectedTrend, geminiKey, fetchWebArticles]);

  return (
    <div className="app">
      <Header />
      <main className="main">
        <StepTracker steps={STEPS} currentStep={step} />
        {!geminiKey && (
          <div className="error-banner fade-in">
            <span className="error-icon">⚠</span>
            <strong>REACT_APP_GEMINI_API_KEY</strong> is not set. Add it to your <code>.env</code> file and restart.
          </div>
        )}
        {geminiKey && step === 0 && (
          <div className="fetch-bar fade-in">
            <p className="fetch-bar-hint">Gemini key loaded from <code>.env</code> ✓</p>
            <button className={`fetch-btn ${loading ? 'fetch-btn--loading' : ''}`} onClick={fetchTrends} disabled={loading}>
              {loading ? <><span className="spin" style={{fontSize:14}}>⟳</span> Fetching…</> : <><span>📡</span> Fetch India Trends</>}
            </button>
          </div>
        )}
        {error && (
          <div className="error-banner fade-in">
            <span className="error-icon">⚠</span>
            {error}
            <button className="error-dismiss" onClick={() => setError('')}>✕</button>
          </div>
        )}
        {trends.length > 0 && (
          <TrendingTopics
            trends={trends}
            selected={selectedTrend}
            onSelect={(t) => { setSelectedTrend(t); setToiArticles([]); setSelectedTOI(null); setGapReport(null); setWebArticles([]); setStep(2); }}
            onScanTOI={fetchTOISitemap}
            loading={loading}
          />
        )}
        {toiArticles.length > 0 && (
          <TOIArticles
            articles={toiArticles}
            selected={selectedTOI}
            onSelect={setSelectedTOI}
            trend={selectedTrend}
            onAnalyze={runAnalysis}
            loading={analysisLoading}
          />
        )}
        {(webArticles.length > 0 || analysisLoading) && (
          <div className="section fade-in">
            <div className="section-header">
              <h2 className="section-title">Top 3 rival articles</h2>
              <span className="section-badge">Google News</span>
            </div>
            {analysisLoading ? (
              <div className="web-articles-skeleton">
                {[1,2,3].map(i => <div key={i} className="skeleton" style={{height:72, marginBottom:10}} />)}
              </div>
            ) : (
              <div className="web-articles-list">
                {webArticles.map((a, i) => (
                  <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="web-article-card">
                    <div className="web-article-rank">#{i+1}</div>
                    <div className="web-article-body">
                      <div className="web-article-source">{a.source || 'Source'}</div>
                      <div className="web-article-title">{a.title}</div>
                      {a.snippet && <div className="web-article-snippet">{a.snippet.slice(0, 120)}…</div>}
                    </div>
                    <span className="web-article-link">↗</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
        {gapReport && <SEOGapReport report={gapReport} toiArticle={selectedTOI} trend={selectedTrend} />}
      </main>
    </div>
  );
}
