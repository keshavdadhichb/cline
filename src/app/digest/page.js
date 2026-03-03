'use client';

import { useState, useEffect } from 'react';

export default function DigestPage() {
    const [digest, setDigest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchDigest() {
            try {
                const res = await fetch('/api/digest');
                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || 'Failed to load digest');
                }
                const data = await res.json();
                setDigest(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchDigest();
    }, []);

    if (loading) {
        return (
            <>
                <div className="page-header">
                    <h1 className="page-title">DAILY DIGEST</h1>
                </div>
                <div className="loading-container">
                    <div className="loading-spinner" />
                    <span className="loading-text">Preparing your digest</span>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <div className="page-header">
                    <h1 className="page-title">DAILY DIGEST</h1>
                </div>
                <div className="empty-state">
                    <p className="empty-state-title">Digest not available yet</p>
                    <p className="empty-state-desc">{error}</p>
                </div>
            </>
        );
    }

    if (!digest) return null;

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">DAILY DIGEST</h1>
            </div>

            <div className="digest-header">
                <h2 className="digest-title">Daily Digest</h2>
                <p className="digest-date">{digest.date}</p>
            </div>

            {digest.greeting && (
                <p className="digest-greeting">{digest.greeting}</p>
            )}

            {digest.top_three && digest.top_three.length > 0 && (
                <div className="digest-section">
                    <h3 className="digest-section-title">Three Things That Matter Today</h3>
                    {digest.top_three.map((item, i) => (
                        <div key={i} className="digest-item">
                            <div className="digest-item-number">{String(i + 1).padStart(2, '0')}</div>
                            <h4 className="digest-item-title">{item.title}</h4>
                            <p className="digest-item-body">{item.explanation}</p>
                        </div>
                    ))}
                </div>
            )}

            {digest.sectors_to_watch && digest.sectors_to_watch.length > 0 && (
                <div className="digest-section">
                    <h3 className="digest-section-title">Sectors to Watch</h3>
                    {digest.sectors_to_watch.map((sector, i) => (
                        <div key={i} className="digest-sector-item">
                            <span className="digest-sector-name">{sector.sector}</span>
                            <span className="digest-sector-reason">{sector.reason}</span>
                        </div>
                    ))}
                </div>
            )}

            {digest.global_summary && (
                <div className="digest-section">
                    <h3 className="digest-section-title">Overnight Global Summary</h3>
                    <p className="digest-item-body">{digest.global_summary}</p>
                </div>
            )}

            {digest.term_of_the_day && (
                <div className="digest-section">
                    <h3 className="digest-section-title">Term of the Day</h3>
                    <p className="digest-term-word">{digest.term_of_the_day.term}</p>
                    <p className="digest-term-def">{digest.term_of_the_day.definition}</p>
                </div>
            )}

            {digest.market_outlook && (
                <div className="digest-section" style={{ borderBottom: 'none' }}>
                    <h3 className="digest-section-title">Market Outlook</h3>
                    <p className="digest-item-body">{digest.market_outlook}</p>
                </div>
            )}
        </>
    );
}
