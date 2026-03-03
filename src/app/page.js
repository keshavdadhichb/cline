'use client';

import { useState, useEffect, useCallback } from 'react';
import MarketTicker from '@/components/MarketTicker';
import NewsCard from '@/components/NewsCard';

function LoadingSkeleton() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton-text wide" />
          <div className="skeleton skeleton-text wide" />
          <div className="skeleton skeleton-text medium" />
          <div style={{ marginTop: 16 }}>
            <div className="skeleton skeleton-text short" />
          </div>
        </div>
      ))}
    </>
  );
}

export default function HomePage() {
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async (force = false) => {
    try {
      if (force) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const url = force ? '/api/news?refresh=true' : '/api/news';
      const res = await fetch(url);

      if (!res.ok) throw new Error('Failed to fetch news');

      const data = await res.json();
      setNews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();

    // Auto-refresh every hour
    const interval = setInterval(() => fetchNews(true), 3600000);
    return () => clearInterval(interval);
  }, [fetchNews]);

  function formatTime(isoString) {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">CLINE</h1>
        <div className="page-actions">
          <button
            className={`refresh-btn ${refreshing ? 'loading' : ''}`}
            onClick={() => fetchNews(true)}
            disabled={refreshing}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 4v6h6" />
              <path d="M23 20v-6h-6" />
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
            </svg>
            {refreshing ? 'Updating' : 'Refresh'}
          </button>
        </div>
      </div>

      <MarketTicker />

      {error && (
        <div className="empty-state">
          <p className="empty-state-title">Unable to load news</p>
          <p className="empty-state-desc">{error}</p>
          <button className="refresh-btn" style={{ marginTop: 16, display: 'inline-flex' }} onClick={() => fetchNews(true)}>
            Try Again
          </button>
        </div>
      )}

      {loading && !news && <LoadingSkeleton />}

      {news && (
        <>
          {news.breaking && news.breaking.length > 0 && (
            <>
              <div className="section-header">
                <span className="section-label breaking">BREAKING</span>
              </div>
              {news.breaking.map((article, i) => (
                <NewsCard key={`b-${i}`} article={article} index={`breaking-${i}`} />
              ))}
            </>
          )}

          {news.today && news.today.length > 0 && (
            <>
              <div className="section-header">
                <span className="section-label">TODAY</span>
              </div>
              {news.today.map((article, i) => (
                <NewsCard key={`t-${i}`} article={article} index={`today-${i}`} />
              ))}
            </>
          )}

          {news.global && news.global.length > 0 && (
            <>
              <div className="section-header">
                <span className="section-label">GLOBAL</span>
              </div>
              {news.global.map((article, i) => (
                <NewsCard key={`g-${i}`} article={article} index={`global-${i}`} />
              ))}
            </>
          )}

          <div className="update-info">
            <span>Updated {formatTime(news.lastUpdated)}</span>
            <span className="update-separator">/</span>
            <span>Next at {formatTime(news.nextUpdate)}</span>
          </div>
        </>
      )}
    </>
  );
}
