'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ArticlePage() {
    const params = useParams();
    const router = useRouter();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/news')
            .then((r) => r.json())
            .then((data) => {
                const all = [...(data.breaking || []), ...(data.today || []), ...(data.global || [])];
                const idx = parseInt(params.id, 10);
                if (all[idx]) {
                    setArticle(all[idx]);
                }
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [params.id]);

    if (loading) {
        return (
            <div className="article-detail">
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">loading article</span>
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="article-detail">
                <button className="article-back" onClick={() => router.push('/')}>
                    ← back to feed
                </button>
                <div className="empty-state">
                    <p className="empty-state-title">Article not found</p>
                    <p className="empty-state-desc">This article may have expired from cache.</p>
                </div>
            </div>
        );
    }

    const formatDate = (d) => {
        if (!d) return '';
        return new Date(d).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'Asia/Kolkata',
        });
    };

    return (
        <div className="article-detail">
            <button className="article-back" onClick={() => router.push('/')}>
                ← back to feed
            </button>

            <h1 className="article-headline">{article.headline}</h1>

            <div className="article-meta">
                <span>{article.source}</span>
                <span className="article-meta-separator">/</span>
                <span>{formatDate(article.pubDate)}</span>
                <span className="article-meta-separator">/</span>
                <span className={`impact-level ${article.impact_level}`}>{article.impact_level} impact</span>
            </div>

            {/* What Happened */}
            <div className="article-section">
                <h2 className="article-section-title">What Happened</h2>
                <p className="article-section-body">
                    {article.what_happened || article.simple_summary || 'Details not available.'}
                </p>
            </div>

            {/* Why It Matters */}
            {article.why_it_matters && (
                <div className="article-section">
                    <h2 className="article-section-title">Why It Matters for India</h2>
                    <p className="article-section-body">{article.why_it_matters}</p>
                </div>
            )}

            {/* Market Impact */}
            {article.market_impact && (article.market_impact.positive?.length > 0 || article.market_impact.negative?.length > 0) && (
                <div className="article-section">
                    <h2 className="article-section-title">Market Impact</h2>
                    {article.market_impact.positive?.length > 0 && (
                        <div className="article-impact-group">
                            <div className="article-impact-label positive">could benefit</div>
                            <div className="article-impact-stocks">
                                {article.market_impact.positive.map((item, i) => (
                                    <div key={i} style={{ marginBottom: 4 }}>+ {item}</div>
                                ))}
                            </div>
                        </div>
                    )}
                    {article.market_impact.negative?.length > 0 && (
                        <div className="article-impact-group">
                            <div className="article-impact-label negative">could suffer</div>
                            <div className="article-impact-stocks">
                                {article.market_impact.negative.map((item, i) => (
                                    <div key={i} style={{ marginBottom: 4 }}>- {item}</div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Sector Tags */}
            {article.sectors?.length > 0 && (
                <div className="article-section">
                    <h2 className="article-section-title">Affected Sectors</h2>
                    <div className="news-card-sectors">
                        {article.sectors.map((s, i) => (
                            <span key={i} className="sector-tag">
                                {s.name}
                                <span className={`sector-impact ${s.impact === '+' ? 'positive' : s.impact === '-' ? 'negative' : 'neutral'}`}>
                                    {s.impact}
                                </span>
                            </span>
                        ))}
                    </div>
                    {article.sectors.some(s => s.detail) && (
                        <div style={{ marginTop: 16 }}>
                            {article.sectors.filter(s => s.detail).map((s, i) => (
                                <div key={i} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 8, paddingLeft: 16, borderLeft: '2px solid var(--border)' }}>
                                    <strong style={{ color: 'var(--text-primary)' }}>{s.name}:</strong> {s.detail}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Key Terms */}
            {article.key_terms?.length > 0 && (
                <div className="article-section">
                    <h2 className="article-section-title">Jargon Buster</h2>
                    {article.key_terms.map((t, i) => (
                        <div key={i} className="article-term">
                            <div className="article-term-name">{t.term}</div>
                            <div className="article-term-definition">{t.definition}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Actions */}
            <div className="article-actions">
                {article.original_link && article.original_link !== '#' && (
                    <a
                        href={article.original_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="article-action-btn"
                    >
                        read original →
                    </a>
                )}
                <button className="article-action-btn" onClick={() => router.push('/')}>
                    ← back to feed
                </button>
            </div>
        </div>
    );
}
