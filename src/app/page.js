'use client';

import { useState, useEffect, useCallback } from 'react';
import MarketTicker from '@/components/MarketTicker';
import NewsCard from '@/components/NewsCard';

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
      const data = await res.json();

      if (data.error) throw new Error(data.error);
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
    const interval = setInterval(() => fetchNews(true), 3600000);
    return () => clearInterval(interval);
  }, [fetchNews]);

  const renderSection = (label, articles, startIndex = 0, isBreaking = false) => {
    if (!articles || articles.length === 0) return null;
    return (
      <>
        <div className="section-header">
          <div className="section-dot" />
          <span className={`section-label ${isBreaking ? 'breaking' : ''}`}>{label}</span>
          <div className="section-line" />
        </div>
        {articles.map((article, i) => (
          <NewsCard key={i} article={article} index={startIndex + i} />
        ))}
      </>
    );
  };

  // Compute start indices for each section
  const breakingCount = news?.breaking?.length || 0;
  const todayCount = news?.today?.length || 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="page-title-accent">cline</span> / feed
          </h1>
        </div>
        <button
          className={`refresh-btn ${refreshing ? 'loading' : ''}`}
          onClick={() => fetchNews(true)}
          disabled={refreshing}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            <path d="M1 4v6h6M23 20v-6h-6" />
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
          </svg>
          {refreshing ? 'updating' : 'refresh'}
        </button>
      </div>

      <MarketTicker />

      {loading ? (
        <div>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-text short" />
              <div className="skeleton skeleton-text wide" style={{ height: 20 }} />
              <div style={{ height: 8 }} />
              <div className="skeleton skeleton-text wide" />
              <div className="skeleton skeleton-text medium" />
              <div style={{ height: 8 }} />
              <div className="skeleton skeleton-text short" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="empty-state">
          <p className="empty-state-title">Something went wrong</p>
          <p className="empty-state-desc">{error}</p>
          <button className="refresh-btn" onClick={() => fetchNews(true)} style={{ marginTop: 24 }}>
            try again
          </button>
        </div>
      ) : (
        <>
          {renderSection('breaking', news?.breaking, 0, true)}
          {renderSection('today', news?.today, breakingCount)}
          {renderSection('global', news?.global, breakingCount + todayCount)}

          {news?.updated && (
            <div className="update-info">
              <span>last updated</span>
              <span className="update-separator">/</span>
              <span>{new Date(news.updated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
