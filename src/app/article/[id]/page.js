'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ArticleDetailPage() {
    const router = useRouter();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Get the article from the cached news data
        async function loadArticle() {
            try {
                const res = await fetch('/api/news');
                if (!res.ok) throw new Error('Failed to load');
                const data = await res.json();

                // Get the article index from the URL
                const path = window.location.pathname;
                const slug = path.split('/article/')[1];

                if (!slug) {
                    router.push('/');
                    return;
                }

                const [category, indexStr] = slug.split('-');
                const index = parseInt(indexStr, 10);

                let found = null;
                if (category === 'breaking' && data.breaking?.[index]) {
                    found = data.breaking[index];
                } else if (category === 'today' && data.today?.[index]) {
                    found = data.today[index];
                } else if (category === 'global' && data.global?.[index]) {
                    found = data.global[index];
                } else if (category === 'sector' && data.all?.[index]) {
                    found = data.all[index];
                }

                if (found) {
                    setArticle(found);
                } else {
                    // Fallback: try to find in all articles
                    if (data.all && data.all.length > 0) {
                        setArticle(data.all[0]);
                    }
                }
            } catch {
                // ignore
            } finally {
                setLoading(false);
            }
        }
        loadArticle();
    }, [router]);

    if (loading) {
        return (
            <div className="article-detail">
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">Loading article</span>
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="article-detail">
                <button className="article-back" onClick={() => router.push('/')}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                    </svg>
                    Back
                </button>
                <div className="empty-state">
                    <p className="empty-state-title">Article not found</p>
                </div>
            </div>
        );
    }

    const positiveSectors = article.sectors_affected?.filter((s) => s.impact === 'positive') || [];
    const negativeSectors = article.sectors_affected?.filter((s) => s.impact === 'negative') || [];

    return (
        <div className="article-detail">
            <button className="article-back" onClick={() => router.back()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                </svg>
                Back
            </button>

            <h1 className="article-headline">{article.headline}</h1>

            <div className="article-meta">
                <span>{article.source}</span>
                <span className="article-meta-separator">/</span>
                <span>{new Date(article.pubDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="article-meta-separator">/</span>
                <span className={`impact-level ${article.impact_level}`}>
                    {article.impact_level} impact
                </span>
            </div>

            <div className="article-section">
                <h2 className="article-section-title">WHAT HAPPENED</h2>
                <p className="article-section-body">{article.simple_summary}</p>
            </div>

            {article.why_it_matters && (
                <div className="article-section">
                    <h2 className="article-section-title">WHY IT MATTERS FOR INDIA</h2>
                    <p className="article-section-body">{article.why_it_matters}</p>
                </div>
            )}

            {(positiveSectors.length > 0 || negativeSectors.length > 0) && (
                <div className="article-section">
                    <h2 className="article-section-title">MARKET IMPACT</h2>

                    {positiveSectors.length > 0 && (
                        <div className="article-impact-group">
                            <p className="article-impact-label positive">Positive</p>
                            {positiveSectors.map((s, i) => (
                                <p key={i} className="article-impact-stocks">
                                    {s.sector}
                                    {s.stocks && s.stocks.length > 0 && ` — ${s.stocks.join(', ')}`}
                                </p>
                            ))}
                        </div>
                    )}

                    {negativeSectors.length > 0 && (
                        <div className="article-impact-group">
                            <p className="article-impact-label negative">Negative</p>
                            {negativeSectors.map((s, i) => (
                                <p key={i} className="article-impact-stocks">
                                    {s.sector}
                                    {s.stocks && s.stocks.length > 0 && ` — ${s.stocks.join(', ')}`}
                                </p>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {article.key_terms && article.key_terms.length > 0 && (
                <div className="article-section">
                    <h2 className="article-section-title">KEY TERMS</h2>
                    {article.key_terms.map((term, i) => (
                        <div key={i} className="article-term">
                            <p className="article-term-name">{term.term}</p>
                            <p className="article-term-definition">{term.definition}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="article-actions">
                {article.link && (
                    <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="article-action-btn"
                    >
                        Read Original
                    </a>
                )}
            </div>
        </div>
    );
}
